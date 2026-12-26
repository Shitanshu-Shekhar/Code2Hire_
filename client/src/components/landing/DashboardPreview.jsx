import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  Code2,
  Compass,
  FileSearch,
  Flame,
  LayoutDashboard,
  Mic,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Badge, DifficultyBadge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';

const SIDEBAR_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', slug: 'dashboard', route: '/dashboard', icon: LayoutDashboard },
      { id: 'dsa', label: 'DSA Tracker', slug: 'dsa-tracker', route: '/dsa', icon: Code2 },
      { id: 'companies', label: 'Company Prep', slug: 'companies', route: '/companies', icon: Building2 },
      { id: 'contests', label: 'Contests', slug: 'contests', route: '/contests', icon: CalendarDays },
    ],
  },
  {
    label: 'AI Intelligence',
    items: [
      { id: 'readiness', label: 'Placement Readiness', slug: 'placement-readiness', route: '/placement-readiness', icon: Compass },
      { id: 'resume', label: 'Resume Analyzer', slug: 'resume-analyzer', route: '/resume-analyzer', icon: FileSearch },
      { id: 'voice', label: 'Voice Interview', slug: 'voice-interview', route: '/voice-interview', icon: Mic },
    ],
  },
];

const ALL_NAV_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items);

const BASE_TOPICS = [
  { name: 'Arrays', baseSolved: 12, total: 16 },
  { name: 'Strings', baseSolved: 9, total: 12 },
  { name: 'Trees', baseSolved: 11, total: 16 },
  { name: 'Graphs', baseSolved: 9, total: 16 },
  { name: 'DP', baseSolved: 7, total: 16 },
];

const INITIAL_DSA_PROBLEMS = [
  { id: 'p1', title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', solved: true },
  { id: 'p2', title: 'Subarray Sum Equals K', topic: 'Arrays', difficulty: 'Medium', solved: true },
  { id: 'p3', title: 'Longest Substring Without Repeating', topic: 'Strings', difficulty: 'Medium', solved: true },
  { id: 'p4', title: 'Binary Tree Level Order Traversal', topic: 'Trees', difficulty: 'Medium', solved: true },
  { id: 'p5', title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', solved: true },
  { id: 'p6', title: 'Coin Change', topic: 'DP', difficulty: 'Medium', solved: true },
  { id: 'p7', title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium', solved: false },
  { id: 'p8', title: 'Longest Increasing Subsequence', topic: 'DP', difficulty: 'Medium', solved: false },
];

const INITIAL_COMPANIES = {
  Google: [
    { id: 'g1', label: 'Graphs, Dynamic Programming & Tree recursion', tag: 'DSA', done: true },
    { id: 'g2', label: 'Algorithmic complexity & clean edge-case handling', tag: 'Problem Solving', done: true },
    { id: 'g3', label: 'System Design & distributed scalability rounds', tag: 'System', done: false },
  ],
  Amazon: [
    { id: 'a1', label: 'Trees, BFS/DFS & Shortest Path rounds', tag: 'DSA', done: true },
    { id: 'a2', label: 'Leadership Principles STAR stories', tag: 'Behavioral', done: false },
    { id: 'a3', label: 'Clean OOP design & modularity', tag: 'LLD', done: false },
  ],
  Microsoft: [
    { id: 'm1', label: 'Arrays, Linked Lists & Tree recursion', tag: 'DSA', done: true },
    { id: 'm2', label: 'OS Concurrency & Thread Synchronization', tag: 'Core CS', done: true },
    { id: 'm3', label: 'Scalable API & Caching architecture', tag: 'System', done: false },
  ],
};

const SAMPLE_CONTESTS = [
  { id: 'c1', platform: 'LeetCode', title: 'Weekly Contest (Sample)', window: 'Sundays · 08:00 IST', duration: '90 min' },
  { id: 'c2', platform: 'Codeforces', title: 'Div. 2 Round (Sample)', window: 'Upcoming · 20:05 IST', duration: '120 min' },
  { id: 'c3', platform: 'CodeChef', title: 'Starters Rated (Sample)', window: 'Wednesdays · 20:00 IST', duration: '120 min' },
];

const RESUME_KEYWORDS = ['Java', 'React.js', 'Node.js', 'MongoDB', 'Docker', 'Redis'];

const VOICE_TOPICS = {
  Java: {
    question: 'How does Java HashMap handle hash collisions after Java 8, and why treeify buckets?',
    scores: { accuracy: 9, clarity: 8, completeness: 8 },
    feedback: 'Clear explanation of linked-list to Red-Black Tree conversion at threshold 8.',
  },
  DSA: {
    question: 'Compare BFS and DFS for shortest path problems and explain space trade-offs.',
    scores: { accuracy: 8, clarity: 9, completeness: 8 },
    feedback: 'Good distinction for unweighted shortest paths; mention queue memory bounds on wide graphs.',
  },
  'System Design': {
    question: 'How would you design rate limiting for a public coding submission API?',
    scores: { accuracy: 8, clarity: 8, completeness: 9 },
    feedback: 'Solid Token Bucket walkthrough using Redis atomic counters.',
  },
};

const HEATMAP_LEVELS = [
  0, 1, 2, 0, 1, 3, 2,
  1, 2, 2, 1, 0, 2, 1,
  0, 1, 3, 2, 2, 1, 0,
  2, 2, 1, 3, 2, 0, 1,
  1, 0, 2, 2, 3, 2, 1,
  0, 2, 1, 1, 2, 3, 2,
  1, 3, 2, 0, 1, 2, 3,
  2, 1, 2, 3, 2, 1, 2,
  0, 1, 3, 2, 3, 2, 1,
  2, 2, 1, 2, 3, 3, 2,
  1, 3, 2, 2, 3, 2, 3,
  2, 3, 3, 2, 3, 3, 3,
];

const LEVEL_CLASSES = [
  'bg-surface-tertiary dark:bg-[#141517] border border-transparent dark:border-[#2A2B30]',
  'bg-blue-200 dark:bg-[#303136]',
  'bg-blue-400 dark:bg-[#71717A]',
  'bg-accent',
];

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const BASE_READINESS = 72;
const BASE_SOLVED = 54;

export function DashboardPreview() {
  const { isAuthenticated } = useAuth();
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });

  const [activeNav, setActiveNav] = useState('dashboard');
  const [problems, setProblems] = useState(INITIAL_DSA_PROBLEMS);
  const [topicFilter, setTopicFilter] = useState('All');
  const [selectedCompany, setSelectedCompany] = useState('Google');
  const [companyChecklists, setCompanyChecklists] = useState(INITIAL_COMPANIES);
  const [reminders, setReminders] = useState(['c1']);
  const [resumeSkills, setResumeSkills] = useState(['Java', 'React.js', 'Node.js', 'MongoDB']);
  const [voiceTrack, setVoiceTrack] = useState('Java');
  const [voiceEvaluated, setVoiceEvaluated] = useState(false);

  // Smooth initial count-up from 0 -> 54 when scrolled into view
  const [displaySolved, setDisplaySolved] = useState(BASE_SOLVED);
  const animatedOnceRef = useRef(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [15, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  // Derived real-time counts from interactive modules
  const initialSolvedInSample = INITIAL_DSA_PROBLEMS.filter((p) => p.solved).length;
  const currentSolvedInSample = problems.filter((p) => p.solved).length;
  const dsaDelta = currentSolvedInSample - initialSolvedInSample;
  const liveTotalSolved = Math.min(150, Math.max(0, BASE_SOLVED + dsaDelta));

  const checklistDoneTotal = Object.values(companyChecklists)
    .flat()
    .filter((i) => i.done).length;
  const initialChecklistDone = Object.values(INITIAL_COMPANIES)
    .flat()
    .filter((i) => i.done).length;
  const companyDelta = checklistDoneTotal - initialChecklistDone;
  const resumeDelta = resumeSkills.length - 4;

  const liveReadiness = Math.min(
    99,
    Math.max(40, BASE_READINESS + dsaDelta * 2 + companyDelta * 2 + resumeDelta * 2 + (voiceEvaluated ? 2 : 0))
  );

  useEffect(() => {
    if (!isInView || animatedOnceRef.current) return undefined;
    animatedOnceRef.current = true;

    if (prefersReducedMotion) {
      setDisplaySolved(liveTotalSolved);
      return undefined;
    }

    setDisplaySolved(0);
    const controls = animate(0, BASE_SOLVED, {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplaySolved(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, prefersReducedMotion]);

  // Keep counter synced after initial animation whenever visitor ticks sample problems
  useEffect(() => {
    if (animatedOnceRef.current) {
      setDisplaySolved(liveTotalSolved);
    }
  }, [liveTotalSolved]);

  const topicStats = useMemo(() => {
    return BASE_TOPICS.map((t) => {
      const extraSolved = problems.filter((p) => p.topic === t.name && p.solved).length;
      const solved = Math.min(t.total, t.baseSolved + extraSolved);
      return {
        name: t.name,
        solved,
        total: t.total,
        pct: Math.round((solved / t.total) * 100),
      };
    });
  }, [problems]);

  const activeNavMeta = ALL_NAV_ITEMS.find((i) => i.id === activeNav) || ALL_NAV_ITEMS[0];
  const targetStrokeOffset = RING_CIRCUMFERENCE * (1 - liveReadiness / 100);

  const toggleProblem = (id) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, solved: !p.solved } : p))
    );
  };

  const toggleChecklist = (id) => {
    setCompanyChecklists((prev) => ({
      ...prev,
      [selectedCompany]: prev[selectedCompany].map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const toggleResumeSkill = (skill) => {
    setResumeSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const toggleReminder = (id) => {
    setReminders((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const visibleProblems =
    topicFilter === 'All' ? problems : problems.filter((p) => p.topic === topicFilter);

  const resumeScore = Math.min(96, 54 + resumeSkills.length * 7);

  return (
    <div ref={containerRef} className="mt-14 max-w-5xl mx-auto" style={{ perspective: '1200px' }}>
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                scale,
                transformPerspective: 1200,
              }
        }
        className="p-[1px] rounded-2xl bg-gradient-to-b from-blue-500/45 via-indigo-500/20 to-border dark:from-[#3F4147] dark:via-[#303136] dark:to-[#303136] shadow-[0_24px_60px_-15px_rgba(37,99,235,0.18)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]"
      >
        <div className="rounded-[15px] bg-surface overflow-hidden">
          {/* Top Chrome Bar */}
          <div className="px-4 py-3 border-b border-border bg-surface-secondary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136] shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136] shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136] shrink-0" />
              <span className="ml-2 text-xs font-mono text-ink-muted truncate">
                code2hire.app / {activeNavMeta.slug}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="blue">Interactive Demo</Badge>
              <Link
                to={isAuthenticated ? activeNavMeta.route : '/register'}
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
              >
                {isAuthenticated ? 'Open full page' : 'Start free'}
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Mobile / Tablet Quick Switcher (< md) */}
          <div className="md:hidden px-3 py-2 border-b border-border bg-surface flex items-center gap-1.5 overflow-x-auto">
            {ALL_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium shrink-0 transition-colors ${
                    isActive
                      ? 'bg-nav-active text-nav-active-text border border-nav-active-border'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-hover border border-transparent'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Interactive Desktop Sidebar */}
            <nav
              aria-label="Workspace preview sections"
              className="hidden md:block md:col-span-3 border-r border-border p-4 bg-surface space-y-4 text-xs"
            >
              {SIDEBAR_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-2">
                    {group.label}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveNav(item.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md font-medium text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          isActive
                            ? 'bg-nav-active text-nav-active-text border border-nav-active-border'
                            : 'text-ink-secondary hover:text-ink hover:bg-surface-hover border border-transparent'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            {/* Dynamic Workspace Content Panel */}
            <div className="md:col-span-9 p-5 sm:p-6 bg-surface-secondary/50 text-left min-h-[372px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {activeNav === 'dashboard' && (
                  <motion.div
                    key="view-dashboard"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      {/* Circular Placement Readiness Ring */}
                      <div className="sm:col-span-5 rounded-xl border border-border bg-surface p-4 flex items-center gap-4">
                        <div className="relative w-20 h-20 shrink-0">
                          <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90" aria-hidden="true">
                            <circle
                              cx="38"
                              cy="38"
                              r={RING_RADIUS}
                              fill="none"
                              stroke="var(--border)"
                              strokeWidth="6.5"
                            />
                            <motion.circle
                              cx="38"
                              cy="38"
                              r={RING_RADIUS}
                              fill="none"
                              stroke="var(--accent)"
                              strokeWidth="6.5"
                              strokeLinecap="round"
                              strokeDasharray={RING_CIRCUMFERENCE}
                              animate={
                                isInView
                                  ? { strokeDashoffset: targetStrokeOffset }
                                  : { strokeDashoffset: RING_CIRCUMFERENCE }
                              }
                              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-base font-bold font-mono text-ink tabular-nums">
                            {liveReadiness}%
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono uppercase tracking-wide text-accent font-semibold">
                            Placement Readiness
                          </p>
                          <p className="text-lg font-bold text-ink mt-0.5 tabular-nums">
                            Placement Readiness {liveReadiness}%
                          </p>
                          <p className="text-[11px] text-ink-muted mt-0.5 inline-flex items-center gap-1">
                            <TrendingUp className="w-3 h-3 text-success-ink" />
                            Target: Software Engineer
                          </p>
                        </div>
                      </div>

                      {/* Problems Solved Counter + Heatmap */}
                      <div className="sm:col-span-7 rounded-xl border border-border bg-surface p-4 flex flex-col justify-between gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-ink-muted font-medium">Solved Progress</p>
                            <p className="text-base sm:text-lg font-bold font-mono text-ink mt-0.5 tabular-nums">
                              Problems solved: {displaySolved}/150
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-subtle border border-accent-border text-[11px] font-medium text-accent">
                            <Flame className="w-3 h-3" />
                            12-day streak
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] text-ink-muted">
                            <span>Coding Activity Heatmap (12 weeks)</span>
                            <span className="inline-flex items-center gap-1">
                              Less
                              {LEVEL_CLASSES.map((cls, idx) => (
                                <span key={idx} className={`w-2 h-2 rounded-[2px] ${cls}`} />
                              ))}
                              More
                            </span>
                          </div>
                          <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-hidden">
                            {HEATMAP_LEVELS.map((level, idx) => (
                              <span
                                key={idx}
                                title={`Day ${idx + 1}: ${level === 0 ? 'Rest day' : `${level * 2} problems logged`}`}
                                className={`w-full aspect-square max-w-[12px] rounded-[2px] transition-transform duration-150 hover:scale-125 ${LEVEL_CLASSES[level]}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Topic-wise Mastery (Clickable to jump to DSA Tracker) */}
                    <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-ink">Topic-wise Mastery</p>
                        <button
                          type="button"
                          onClick={() => setActiveNav('dsa')}
                          className="text-[11px] font-mono text-accent hover:underline"
                        >
                          Practice problems →
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                        {topicStats.map((topic, idx) => (
                          <button
                            key={topic.name}
                            type="button"
                            onClick={() => {
                              setTopicFilter(topic.name);
                              setActiveNav('dsa');
                            }}
                            className="text-left p-2.5 rounded-lg border border-border bg-surface-secondary/70 hover:border-border-strong hover:bg-surface-hover space-y-1.5 transition-colors"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-ink">{topic.name}</span>
                              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                                {topic.solved}/{topic.total}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-accent rounded-full"
                                initial={prefersReducedMotion ? { width: `${topic.pct}%` } : { width: '0%' }}
                                animate={isInView ? { width: `${topic.pct}%` } : { width: '0%' }}
                                transition={{
                                  duration: 0.45,
                                  delay: prefersReducedMotion ? 0 : 0.05 + idx * 0.04,
                                  ease: 'easeOut',
                                }}
                              />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeNav === 'dsa' && (
                  <motion.div
                    key="view-dsa"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">DSA Problem Sheet (Interactive Demo)</h3>
                        <p className="text-[11px] text-ink-muted">
                          Tick problems below to watch Dashboard solved progress &amp; readiness update live
                        </p>
                      </div>
                      <Badge variant="blue">{liveTotalSolved} / 150 solved</Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Arrays', 'Strings', 'Trees', 'Graphs', 'DP'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopicFilter(t)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                            topicFilter === t
                              ? 'bg-accent text-accent-ink border-transparent'
                              : 'bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-hover'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border bg-surface divide-y divide-border">
                      {visibleProblems.slice(0, 5).map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => toggleProblem(q.id)}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-surface-hover transition-colors text-left"
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            {q.solved ? (
                              <CheckCircle2 className="w-4 h-4 text-success-ink shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-ink-muted shrink-0" />
                            )}
                            <span
                              className={`font-medium truncate ${
                                q.solved ? 'line-through text-ink-muted' : 'text-ink'
                              }`}
                            >
                              {q.title}
                            </span>
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge variant="neutral">{q.topic}</Badge>
                            <DifficultyBadge difficulty={q.difficulty} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeNav === 'companies' && (
                  <motion.div
                    key="view-companies"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Company Preparation Checklists</h3>
                        <p className="text-[11px] text-ink-muted">
                          Switch tracks and check off preparation milestones
                        </p>
                      </div>
                      <Badge variant="blue">8 Hiring Tracks</Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {Object.keys(companyChecklists).map((comp) => (
                        <button
                          key={comp}
                          type="button"
                          onClick={() => setSelectedCompany(comp)}
                          className={`px-3 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                            selectedCompany === comp
                              ? 'bg-accent text-accent-ink border-transparent'
                              : 'bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-hover'
                          }`}
                        >
                          {comp}
                        </button>
                      ))}
                    </div>

                    {(() => {
                      const items = companyChecklists[selectedCompany] || [];
                      const done = items.filter((i) => i.done).length;
                      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
                      return (
                        <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-ink">{selectedCompany} Track</span>
                            <span className="font-mono text-ink-muted">
                              {done}/{items.length} completed ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="divide-y divide-border pt-1">
                            {items.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleChecklist(item.id)}
                                className="w-full py-2.5 flex items-center justify-between gap-2 text-left text-xs hover:bg-surface-hover px-1.5 -mx-1.5 rounded transition-colors"
                              >
                                <span className="inline-flex items-center gap-2 min-w-0">
                                  {item.done ? (
                                    <CheckCircle2 className="w-4 h-4 text-success-ink shrink-0" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-ink-muted shrink-0" />
                                  )}
                                  <span className={item.done ? 'line-through text-ink-muted' : 'text-ink font-medium'}>
                                    {item.label}
                                  </span>
                                </span>
                                <Badge variant="neutral">{item.tag}</Badge>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </motion.div>
                )}

                {activeNav === 'contests' && (
                  <motion.div
                    key="view-contests"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Coding Contest Calendar</h3>
                        <p className="text-[11px] text-ink-muted">
                          Inside the workspace, live feeds sync directly from LeetCode, Codeforces &amp; CodeChef
                        </p>
                      </div>
                      <Badge variant="neutral">Sample Preview</Badge>
                    </div>

                    <div className="space-y-2.5">
                      {SAMPLE_CONTESTS.map((c) => {
                        const saved = reminders.includes(c.id);
                        return (
                          <div
                            key={c.id}
                            className="p-3.5 rounded-xl border border-border bg-surface flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <Badge variant={c.platform === 'LeetCode' ? 'amber' : c.platform === 'Codeforces' ? 'blue' : 'neutral'}>
                                  {c.platform}
                                </Badge>
                                <span className="font-semibold text-ink">{c.title}</span>
                              </div>
                              <p className="text-[11px] font-mono text-ink-muted">
                                {c.window} · {c.duration}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleReminder(c.id)}
                              className={`px-3 py-1.5 rounded-md text-[11px] font-medium border transition-colors ${
                                saved
                                  ? 'bg-success-subtle text-success-ink border-success-border'
                                  : 'bg-surface-secondary text-ink border-border hover:bg-surface-hover'
                              }`}
                            >
                              {saved ? 'Reminder Added ✓' : 'Remind Me'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {activeNav === 'readiness' && (
                  <motion.div
                    key="view-readiness"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">AI Placement Readiness Engine</h3>
                        <p className="text-[11px] text-ink-muted">
                          Combines weighted real metrics across 4 placement pillars
                        </p>
                      </div>
                      <Badge variant="blue">{liveReadiness}% Overall</Badge>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      {[
                        { label: 'DSA Progress (35%)', value: Math.round((liveTotalSolved / 150) * 100) },
                        { label: 'Technical Interviews (25%)', value: voiceEvaluated ? 84 : 76 },
                        { label: 'Resume Match (20%)', value: resumeScore },
                        { label: 'Company Tracks (20%)', value: Math.round((checklistDoneTotal / 9) * 100) },
                      ].map((pillar) => (
                        <div key={pillar.label} className="p-3.5 rounded-xl border border-border bg-surface space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-ink">{pillar.label}</span>
                            <span className="font-mono font-semibold text-accent">{pillar.value}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-full transition-all duration-300"
                              style={{ width: `${pillar.value}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeNav === 'resume' && (
                  <motion.div
                    key="view-resume"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">AI Resume Compatibility Audit</h3>
                        <p className="text-[11px] text-ink-muted">
                          Click skill keywords to simulate how detected stack skills improve compatibility
                        </p>
                      </div>
                      <Badge variant={resumeScore >= 75 ? 'green' : 'amber'}>{resumeScore} / 100</Badge>
                    </div>

                    <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {RESUME_KEYWORDS.map((skill) => {
                          const active = resumeSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleResumeSkill(skill)}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                                active
                                  ? 'bg-success-subtle text-success-ink border-success-border'
                                  : 'bg-surface-secondary text-ink-muted border-border hover:text-ink'
                              }`}
                            >
                              {active ? `✓ ${skill}` : `+ ${skill}`}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-3 rounded-lg border border-border bg-surface-secondary/60 text-xs space-y-1.5">
                        <p className="text-[10px] font-mono font-semibold text-accent uppercase">
                          Sample AI Bullet Suggestion
                        </p>
                        <p className="text-ink-muted line-through">
                          Built a backend API for student tracking using Node.js.
                        </p>
                        <p className="text-ink font-medium">
                          Engineered REST APIs with Express &amp; MongoDB aggregations, reducing query latency cleanly across 150+ DSA records.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeNav === 'voice' && (
                  <motion.div
                    key="view-voice"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Voice AI Mock Interview</h3>
                        <p className="text-[11px] text-ink-muted">
                          Switch interview track and preview instant AI rubric scoring
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {Object.keys(VOICE_TOPICS).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setVoiceTrack(t);
                              setVoiceEvaluated(false);
                            }}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                              voiceTrack === t
                                ? 'bg-accent text-accent-ink border-transparent'
                                : 'bg-surface text-ink-secondary border-border hover:text-ink'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="w-8 h-8 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center shrink-0">
                          <Bot className="w-4 h-4" />
                        </span>
                        <div className="space-y-1">
                          <p className="text-[11px] font-mono text-accent font-semibold">
                            INTERVIEWER QUESTION · {voiceTrack.toUpperCase()}
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-ink leading-relaxed">
                            {VOICE_TOPICS[voiceTrack].question}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                        <button
                          type="button"
                          onClick={() => setVoiceEvaluated((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-accent-ink hover:bg-accent-hover text-xs font-medium transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {voiceEvaluated ? 'Hide Sample Rubric' : 'Preview AI Rubric Evaluation'}
                        </button>
                        <Link
                          to={isAuthenticated ? '/voice-interview' : '/register'}
                          className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1"
                        >
                          Launch real voice mic →
                        </Link>
                      </div>

                      {voiceEvaluated && (
                        <div className="p-3 rounded-lg border border-border bg-surface-secondary/60 space-y-2 text-xs">
                          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                            <div className="p-1.5 rounded border border-border bg-surface">
                              Accuracy: {VOICE_TOPICS[voiceTrack].scores.accuracy}/10
                            </div>
                            <div className="p-1.5 rounded border border-border bg-surface">
                              Clarity: {VOICE_TOPICS[voiceTrack].scores.clarity}/10
                            </div>
                            <div className="p-1.5 rounded border border-border bg-surface">
                              Depth: {VOICE_TOPICS[voiceTrack].scores.completeness}/10
                            </div>
                          </div>
                          <p className="text-ink-secondary">{VOICE_TOPICS[voiceTrack].feedback}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Subtle Footer Strip Linking to Full App */}
              <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <span>
                  Click any module in the sidebar to test how Code2Hire connects your placement workflow.
                </span>
                <Link
                  to={isAuthenticated ? activeNavMeta.route : '/register'}
                  className="font-medium text-accent hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  {isAuthenticated ? `Open ${activeNavMeta.label}` : 'Create free workspace'}
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
