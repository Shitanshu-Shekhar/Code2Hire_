import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  Code2,
  Compass,
  FileSearch,
  Layers,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  Target,
  UserPlus,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

const CORE_FEATURES = [
  {
    icon: Code2,
    title: '90-Problem DSA Tracker',
    description:
      'Practice across 15 core data structures and algorithms topics with search, company tags, personal notes, and solution URLs.',
  },
  {
    icon: FileSearch,
    title: 'AI Resume Analyzer',
    description:
      'Drag and drop your PDF resume for backend text extraction, missing skill detection, and bullet-level improvement suggestions.',
  },
  {
    icon: MessageSquareCode,
    title: 'AI Mock Interviews',
    description:
      'Run interactive Q&A across Java, DSA, MERN, DBMS, OS, CN, OOP, and HR with per-answer rubric scoring and session history.',
  },
  {
    icon: Building2,
    title: 'Company Preparation',
    description:
      'Dedicated checklists and topic guides for Wissen Technology, Amazon, Microsoft, Google, Accenture, Infosys, TCS, and Cognizant.',
  },
  {
    icon: CalendarDays,
    title: 'Live Contest Calendar',
    description:
      'Real-time upcoming schedules and countdowns from LeetCode, Codeforces, and CodeChef with official contest links.',
  },
  {
    icon: BarChart3,
    title: 'Real Progress Analytics',
    description:
      'Every chart, streak, and metric is computed strictly from your authenticated MongoDB records—never synthetic data.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: 'STEP 1',
    icon: UserPlus,
    title: 'Create your profile',
    description:
      'Set your college, graduation year, technical skills, and target engineering role in a private student account.',
  },
  {
    step: 'STEP 2',
    icon: Code2,
    title: 'Practice 90 DSA problems',
    description:
      'Filter by topic, difficulty, or company tag, save solution links, and build a genuine daily streak.',
  },
  {
    step: 'STEP 3',
    icon: Building2,
    title: 'Master company tracks',
    description:
      'Work through structured checklists for Wissen Technology, Amazon, Microsoft, Google, and campus recruiters.',
  },
  {
    step: 'STEP 4',
    icon: FileSearch,
    title: 'Audit resume with AI',
    description:
      'Upload your PDF resume and target job description to uncover skill gaps and rewrite weak project bullets.',
  },
  {
    step: 'STEP 5',
    icon: MessageSquareCode,
    title: 'Simulate interviews',
    description:
      'Answer multi-turn technical and behavioral questions and review detailed rubric feedback before the real round.',
  },
];

const INSIDE_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'dsa', label: 'DSA Tracker' },
  { id: 'company', label: 'Company Prep' },
  { id: 'resume', label: 'AI Resume' },
  { id: 'interview', label: 'Mock Interview' },
];

const INITIAL_DSA_ROWS = [
  { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', platform: 'LeetCode', solved: true },
  { title: 'LRU Cache', topic: 'Hashing', difficulty: 'Medium', platform: 'LeetCode', solved: true },
  { title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', platform: 'LeetCode', solved: false },
  { title: 'Merge k Sorted Lists', topic: 'Heap', difficulty: 'Hard', platform: 'LeetCode', solved: false },
];

const INITIAL_WISSEN_CHECKLIST = [
  { id: 'w1', label: 'Core Java OOP, HashMap internals & Collections', tag: 'Java', done: true },
  { id: 'w2', label: 'SQL Joins, Indexing & Query Optimization', tag: 'DBMS', done: true },
  { id: 'w3', label: 'Arrays, Hashing & Sliding Window Patterns', tag: 'DSA', done: false },
  { id: 'w4', label: 'System walkthrough of flagship MERN project', tag: 'Projects', done: false },
];

const READINESS_PILLARS = [
  {
    tag: 'DSA & PROBLEM SOLVING',
    title: 'Structured 15-Topic Mastery',
    description:
      'From Arrays and Sliding Window to Dynamic Programming and Graphs—every solved question logs to your personal timeline and streak.',
    meta: '90 LeetCode problems · 15 topics',
  },
  {
    tag: 'COMPANY TARGETING',
    title: 'Wissen Technology & Product Tracks',
    description:
      'Separates verified company expectations from community-contributed interview topics so you prepare with complete clarity.',
    meta: '8 company tracks · Interactive checklists',
  },
  {
    tag: 'GEMINI AI FEEDBACK',
    title: 'Actionable Resume & Interview Audits',
    description:
      'Backend-secured Gemini AI evaluates real extracted PDF text and multi-turn interview answers with transparent scoring.',
    meta: '9 interview categories · PDF export',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [dsaRows, setDsaRows] = useState(INITIAL_DSA_ROWS);
  const [checklist, setChecklist] = useState(INITIAL_WISSEN_CHECKLIST);

  // Quick roadmap starter form (navigates directly to /register with chosen role)
  const [starterRole, setStarterRole] = useState('Software Engineer');
  const [starterName, setStarterName] = useState('');
  const [starterEmail, setStarterEmail] = useState('');

  const solvedPreviewCount = dsaRows.filter((r) => r.solved).length;
  const checklistDoneCount = checklist.filter((c) => c.done).length;

  const handleQuickStartSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (starterRole.trim()) params.set('role', starterRole.trim());
    if (starterName.trim()) params.set('name', starterName.trim());
    if (starterEmail.trim()) params.set('email', starterEmail.trim());
    navigate(`/register?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. Hero Section — Clean White Canvas */}
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-border bg-accent-subtle text-xs font-medium text-accent">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI-Powered Placement Preparation Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.12]">
                Your Preparation. Your Progress. Your Next Opportunity.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl mx-auto">
                Everything you need to prepare for software engineering interviews, track your coding
                progress and improve your placement readiness.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link to="/register">
                  <Button variant="brand" size="lg" className="rounded-lg px-6">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#inside-app">
                  <Button variant="secondary" size="lg" className="rounded-lg px-6">
                    Explore Features
                  </Button>
                </a>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-6 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                  Private JWT-secured student accounts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                  90 curated LeetCode problems
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                  Real MongoDB analytics
                </span>
              </div>
            </div>

            {/* Hero Product Window Mockup */}
            <div className="mt-14 max-w-5xl mx-auto rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-surface-secondary flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <span className="ml-2 text-xs font-mono text-ink-muted">
                    code2hire.app / dashboard
                  </span>
                </div>
                <Badge variant="blue">Live Workspace Preview</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Mini Sidebar Preview */}
                <div className="hidden md:block md:col-span-3 border-r border-border p-4 bg-surface space-y-4 text-xs">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-2">
                      Workspace
                    </p>
                    {['Dashboard', 'DSA Tracker', 'Company Prep', 'Contests'].map((item, idx) => (
                      <div
                        key={item}
                        className={`px-2.5 py-1.5 rounded-md font-medium ${
                          idx === 0
                            ? 'bg-accent-subtle text-accent border border-accent-border'
                            : 'text-ink-secondary'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-2">
                      AI Preparation
                    </p>
                    {['Resume Analyzer', 'Voice Interview', 'Mock Interview'].map((item) => (
                      <div key={item} className="px-2.5 py-1.5 rounded-md text-ink-secondary">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Main Snapshot */}
                <div className="md:col-span-9 p-5 sm:p-6 space-y-5 bg-surface-secondary/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">Student Placement Overview</p>
                      <p className="text-xs text-ink-muted">
                        All counts start at zero and reflect real database records
                      </p>
                    </div>
                    <Badge variant="neutral">Target: Software Engineer</Badge>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-lg border border-border bg-surface">
                      <p className="text-[11px] text-ink-muted">Problems Solved</p>
                      <p className="text-lg font-semibold font-mono text-ink mt-1">0 / 90</p>
                    </div>
                    <div className="p-3.5 rounded-lg border border-border bg-surface">
                      <p className="text-[11px] text-ink-muted">Current Streak</p>
                      <p className="text-lg font-semibold font-mono text-ink mt-1">0 days</p>
                    </div>
                    <div className="p-3.5 rounded-lg border border-border bg-surface">
                      <p className="text-[11px] text-ink-muted">Company Tracks</p>
                      <p className="text-lg font-semibold font-mono text-ink mt-1">8 Ready</p>
                    </div>
                    <div className="p-3.5 rounded-lg border border-border bg-surface">
                      <p className="text-[11px] text-ink-muted">AI Modules</p>
                      <p className="text-lg font-semibold font-mono text-ink mt-1">Gemini</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Features Section — Light Grey Subtle Contrast */}
        <section id="features" className="border-b border-border bg-surface-secondary">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Core Features
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-2">
                Focused tools for every stage of technical hiring
              </h2>
              <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
                Replace scattered spreadsheets, bookmarks, and interview notes with a unified
                placement platform engineered for clarity.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CORE_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="p-6 rounded-lg border border-border bg-surface hover:border-accent-border transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
                  >
                    <div className="w-10 h-10 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{feature.title}</h3>
                    <p className="text-xs text-ink-secondary leading-relaxed mt-2">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Clean Light "How It Works" Section */}
        <section
          id="how-it-works"
          className="relative overflow-hidden bg-surface text-ink border-b border-border"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                How It Works
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-3 leading-tight">
                Students don&apos;t just practice.
                <br />
                They get interview-ready.
              </h2>
              <p className="text-sm text-ink-secondary mt-4 leading-relaxed">
                From an empty profile to confident technical rounds—here is the exact workflow
                students follow inside Code2Hire.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="p-5 rounded-lg border border-border bg-surface-secondary/60 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-lg border border-accent-border bg-accent-subtle flex items-center justify-center text-accent">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-[11px] font-mono font-semibold tracking-wider text-accent">
                      {item.step}
                    </p>
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    <p className="text-xs text-ink-secondary leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. "Inside the App" Interactive Product Showcase */}
        <section
          id="inside-app"
          className="border-b border-border bg-surface-secondary"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Inside the App
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
                Real screens. No filler.
              </h2>
              <p className="text-sm text-ink-secondary mt-3">
                Switch between modules below to interact with the actual Code2Hire workspace experience.
              </p>

              {/* Pill Tab Switcher */}
              <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-lg bg-surface border border-border shadow-sm">
                {INSIDE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveScreen(tab.id)}
                    className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      activeScreen === tab.id
                        ? 'bg-accent text-white shadow-sm'
                        : 'text-ink-secondary hover:text-ink hover:bg-surface-secondary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Mockup Frame */}
            <div className="max-w-3xl mx-auto rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-surface-secondary flex items-center justify-between text-xs">
                <span className="font-mono text-ink-muted">
                  code2hire / {activeScreen}
                </span>
                <span className="text-[11px] text-accent font-medium">
                  Interactive Preview
                </span>
              </div>

              <div className="p-6">
                {activeScreen === 'dashboard' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-ink">
                          Welcome back, Candidate
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Real-time placement overview powered by MongoDB aggregations
                        </p>
                      </div>
                      <Badge variant="blue">Software Engineer</Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'DSA Solved', value: '34 / 90' },
                        { label: 'Active Streak', value: '6 days' },
                        { label: 'Overall Prep', value: '48%' },
                        { label: 'AI Sessions', value: '4 reports' },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="p-3.5 rounded-lg border border-border bg-surface-secondary"
                        >
                          <p className="text-[11px] text-ink-muted">{stat.label}</p>
                          <p className="text-base font-bold font-mono text-ink mt-1">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-surface-secondary space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink">Continue Learning · Wissen Technology</span>
                        <span className="font-mono text-ink-muted">60%</span>
                      </div>
                      <ProgressBar value={60} />
                    </div>
                  </div>
                )}

                {activeScreen === 'dsa' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-secondary">
                        Click any problem to test live progress tracking:
                      </span>
                      <span className="font-mono font-semibold text-ink">
                        {solvedPreviewCount} / {dsaRows.length} solved
                      </span>
                    </div>
                    <ProgressBar
                      value={solvedPreviewCount}
                      max={dsaRows.length}
                    />
                    <div className="border border-border rounded-lg divide-y divide-border text-xs">
                      {dsaRows.map((row) => (
                        <button
                          key={row.title}
                          type="button"
                          onClick={() =>
                            setDsaRows((prev) =>
                              prev.map((item) =>
                                item.title === row.title
                                  ? { ...item, solved: !item.solved }
                                  : item
                              )
                            )
                          }
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-secondary/70 transition-colors text-left"
                        >
                          <span className="inline-flex items-center gap-2.5 font-medium text-ink">
                            {row.solved ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-ink-muted shrink-0" />
                            )}
                            <span className={row.solved ? 'line-through text-ink-muted' : ''}>
                              {row.title}
                            </span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-ink-muted">{row.topic}</span>
                            <DifficultyBadge difficulty={row.difficulty} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeScreen === 'company' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Wissen Technology Track</h3>
                        <p className="text-ink-muted">Interactive preparation checklist</p>
                      </div>
                      <span className="font-mono font-semibold text-ink">
                        {checklistDoneCount} / {checklist.length} done
                      </span>
                    </div>
                    <ProgressBar
                      value={checklistDoneCount}
                      max={checklist.length}
                    />
                    <div className="border border-border rounded-lg divide-y divide-border text-xs">
                      {checklist.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setChecklist((prev) =>
                              prev.map((c) =>
                                c.id === item.id ? { ...c, done: !c.done } : c
                              )
                            )
                          }
                          className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-secondary/70 transition-colors text-left"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            {item.done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-ink-muted shrink-0" />
                            )}
                            <span className={item.done ? 'line-through text-ink-muted' : 'text-ink'}>
                              {item.label}
                            </span>
                          </span>
                          <Badge variant="neutral">{item.tag}</Badge>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeScreen === 'resume' && (
                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          AI Resume Compatibility Report
                        </h3>
                        <p className="text-ink-muted">
                          Extracted from uploaded PDF · Clearly labeled AI compatibility estimate
                        </p>
                      </div>
                      <Badge variant="blue">82 / 100</Badge>
                    </div>
                    <ProgressBar value={82} />
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg border border-border bg-surface-secondary space-y-2">
                        <p className="font-semibold text-ink">Skills Detected</p>
                        <div className="flex flex-wrap gap-1.5">
                          {['Java', 'React.js', 'Node.js', 'Express', 'MongoDB', 'SQL'].map(
                            (skill) => (
                              <Badge key={skill} variant="green">
                                {skill}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-lg border border-border bg-surface-secondary space-y-2">
                        <p className="font-semibold text-ink">Suggested Keywords</p>
                        <div className="flex flex-wrap gap-1.5">
                          {['Unit Testing', 'System Design', 'Redis'].map((skill) => (
                            <Badge key={skill} variant="amber">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeScreen === 'interview' && (
                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          Java Technical Mock Interview
                        </h3>
                        <p className="text-ink-muted">
                          Multi-turn Gemini AI evaluation saved to MongoDB
                        </p>
                      </div>
                      <Badge variant="green">85% Score</Badge>
                    </div>
                    <div className="p-3.5 rounded-lg border border-border bg-surface-secondary">
                      <p className="font-mono text-[11px] text-accent">
                        QUESTION 1 OF 5
                      </p>
                      <p className="font-medium text-ink mt-1">
                        Explain how Java HashMap handles hash collisions and why Java 8 introduced
                        balanced trees for bucket chains.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                      <div className="p-2.5 rounded-lg border border-border">Accuracy: 9/10</div>
                      <div className="p-2.5 rounded-lg border border-border">Clarity: 8/10</div>
                      <div className="p-2.5 rounded-lg border border-border">Explanation: 9/10</div>
                      <div className="p-2.5 rounded-lg border border-border">Complete: 8/10</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. "Why Code2Hire" Editorial Story + Placement Pillars */}
        <section id="why-code2hire" className="border-b border-border bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-24">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Why Code2Hire
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Built for students. Built for placements.
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Campus placement prep gets messy fast—DSA sheets in one tab, company notes in another,
                resume feedback buried in chat threads, and mock interviews with no persistent rubric.
                Code2Hire brings every workflow together into one fast, developer-focused workspace
                backed by real data.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5 mt-14">
              {READINESS_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-6 rounded-lg border border-border bg-surface-secondary/70 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[11px] font-mono font-semibold text-accent">
                      {pillar.tag}
                    </p>
                    <h3 className="text-base font-semibold text-ink mt-2">{pillar.title}</h3>
                    <p className="text-xs text-ink-secondary leading-relaxed mt-2.5">
                      {pillar.description}
                    </p>
                  </div>
                  <p className="text-[11px] font-mono text-ink-muted pt-4 mt-5 border-t border-border">
                    {pillar.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Clean Blue + White CTA Card + Quick Start Form */}
        <section className="bg-surface-secondary py-20 lg:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
            {/* Clean Light Blue Highlighted CTA Banner */}
            <div className="rounded-xl border border-accent-border bg-surface px-6 py-12 sm:px-12 sm:py-14 text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Get Started
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-3 max-w-xl mx-auto leading-tight">
                Ready to step into your next software interview?
              </h2>
              <p className="text-sm text-ink-secondary mt-3 max-w-lg mx-auto">
                Create your private student workspace in seconds and start tracking real progress
                across DSA, companies, resumes, and mock interviews.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link to="/register">
                  <Button variant="brand" size="lg" className="rounded-lg px-7">
                    Create Free Account
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg" className="rounded-lg px-6">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>

            {/* Bottom Split Section — Pre-fill Onboarding & Launch */}
            <div className="grid md:grid-cols-12 gap-8 items-center rounded-xl border border-border bg-surface p-7 sm:p-10 shadow-sm">
              <div className="md:col-span-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                  Start Your Track
                </p>
                <h3 className="text-2xl font-bold tracking-tight text-ink">
                  Targeting campus placements this season?
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Enter your name, college email, and target role to jump straight into workspace
                  registration with your preparation profile pre-filled.
                </p>
                <div className="pt-2 space-y-2 text-xs text-ink-muted">
                  <p className="inline-flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-accent" />
                    Tailored for SDE Intern, Full-Stack &amp; Backend drives
                  </p>
                  <br />
                  <p className="inline-flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-accent" />
                    Zero synthetic metrics—100% real personal progress
                  </p>
                  <br />
                  <p className="inline-flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-accent" />
                    Includes Wissen Technology, Amazon, Microsoft &amp; Google tracks
                  </p>
                </div>
              </div>

              <form onSubmit={handleQuickStartSubmit} className="md:col-span-7 space-y-4">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="qs-name" className="block text-xs font-medium text-ink mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="qs-name"
                      type="text"
                      placeholder="Shitanshu Shekhar"
                      value={starterName}
                      onChange={(e) => setStarterName(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-surface text-ink border border-border rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="qs-email" className="block text-xs font-medium text-ink mb-1.5">
                      Email
                    </label>
                    <input
                      id="qs-email"
                      type="email"
                      placeholder="you@college.edu"
                      value={starterEmail}
                      onChange={(e) => setStarterEmail(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-surface text-ink border border-border rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="qs-role" className="block text-xs font-medium text-ink mb-1.5">
                    Target Job Role
                  </label>
                  <input
                    id="qs-role"
                    type="text"
                    placeholder="Software Engineer"
                    value={starterRole}
                    onChange={(e) => setStarterRole(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-surface text-ink border border-border rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
                  />
                </div>

                <Button type="submit" variant="brand" size="lg" className="w-full rounded-lg">
                  Continue to Registration
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
