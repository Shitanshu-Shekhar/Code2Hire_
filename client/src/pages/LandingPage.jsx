import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  FileSearch,
  MessageSquareCode,
  Building2,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';

const CORE_FEATURES = [
  {
    icon: Code2,
    title: 'Structured DSA Tracker',
    description:
      'Practice 90 curated LeetCode problems across 15 core DSA categories with personal notes, solution URLs, and completion dates.',
  },
  {
    icon: FileSearch,
    title: 'AI Resume Analyzer',
    description:
      'Upload a PDF resume, compare against a target role or job description, and review extracted skill gaps and bullet-level feedback.',
  },
  {
    icon: MessageSquareCode,
    title: 'AI Mock Interviews',
    description:
      'Run multi-turn technical and behavioral interviews across Java, DSA, MERN, DBMS, OS, CN, OOP, and HR with structured scoring.',
  },
  {
    icon: Building2,
    title: 'Company-Wise Preparation',
    description:
      'Dedicated preparation tracks for Wissen Technology, Amazon, Microsoft, Google, Accenture, Infosys, TCS, and Cognizant.',
  },
  {
    icon: CalendarDays,
    title: 'Live Contest Calendar',
    description:
      'Track upcoming coding contests from LeetCode, Codeforces, and CodeChef with real countdowns and official links.',
  },
  {
    icon: BarChart3,
    title: 'Real Progress Analytics',
    description:
      'Every metric, streak, and chart is computed from your actual database records—no inflated numbers or synthetic activity.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Create your student workspace',
    description:
      'Set your target engineering role, graduation year, and technical skill stack in a private, JWT-secured student account.',
  },
  {
    step: '02',
    title: 'Practice DSA and company tracks',
    description:
      'Work through 90 curated LeetCode problems by topic and difficulty, save solution links, and check off company checklists.',
  },
  {
    step: '03',
    title: 'Audit your resume with Gemini AI',
    description:
      'Extract text from your PDF resume on the backend and receive structured skill-gap, project, and bullet improvement reports.',
  },
  {
    step: '04',
    title: 'Simulate interviews and measure readiness',
    description:
      'Answer generated interview questions, inspect technical and communication rubrics, and revisit saved session reports.',
  },
];

const INITIAL_PREVIEW_DSA = [
  { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', platform: 'LeetCode', solved: true },
  { title: 'LRU Cache', topic: 'Hashing', difficulty: 'Medium', platform: 'LeetCode', solved: true },
  { title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', platform: 'LeetCode', solved: false },
  { title: 'Merge k Sorted Lists', topic: 'Heap', difficulty: 'Hard', platform: 'LeetCode', solved: false },
];

const INITIAL_CHECKLIST = [
  { id: 'w1', label: 'Core Java OOP, HashMap internals & Collections', tag: 'Java', done: true },
  { id: 'w2', label: 'SQL Joins, Indexing & Query Optimization', tag: 'DBMS', done: false },
  { id: 'w3', label: 'Arrays, Hashing & Sliding Window Patterns', tag: 'DSA', done: false },
];

export function LandingPage() {
  const [heroTab, setHeroTab] = useState('dsa');
  const [previewDsa, setPreviewDsa] = useState(INITIAL_PREVIEW_DSA);
  const [previewChecklist, setPreviewChecklist] = useState(INITIAL_CHECKLIST);
  const [topicFilter, setTopicFilter] = useState('All');

  const solvedPreviewCount = previewDsa.filter((q) => q.solved).length;
  const checklistDoneCount = previewChecklist.filter((c) => c.done).length;

  const filteredPreviewRows =
    topicFilter === 'All'
      ? previewDsa
      : previewDsa.filter((q) => q.topic === topicFilter);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <PublicNavbar />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <section className="border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-border bg-surface-secondary text-xs font-mono text-ink-secondary">
                  <Terminal className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Code2Hire · Campus Placement Platform</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-ink leading-[1.15]">
                  Your Preparation. Your Progress. Your Next Opportunity.
                </h1>

                <p className="text-base text-ink-secondary leading-relaxed max-w-xl">
                  Everything you need to prepare for software engineering interviews, track your
                  coding progress and improve your placement readiness.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/register">
                    <Button size="lg">
                      Get Started
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <a href="#features">
                    <Button variant="secondary" size="lg">
                      Explore Features
                    </Button>
                  </a>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-ink-secondary" />
                    Private student accounts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-ink-secondary" />
                    90 curated LeetCode problems
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-ink-secondary" />
                    Backend-secured Gemini AI
                  </span>
                </div>
              </div>

              {/* Interactive Application Workspace Preview */}
              <div className="lg:col-span-6">
                <div className="border border-border rounded-lg bg-surface-secondary overflow-hidden shadow-sm">
                  <div className="px-4 py-2.5 border-b border-border bg-surface flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="ml-2 text-xs font-mono text-ink-muted">
                        app.code2hire / workspace
                      </span>
                    </div>
                    <Badge variant="blue">Interactive Preview</Badge>
                  </div>

                  {/* Interactive Preview Tabs */}
                  <div className="px-4 pt-3 bg-surface border-b border-border flex items-center gap-1 text-xs">
                    {[
                      { id: 'dsa', label: 'DSA Tracker' },
                      { id: 'company', label: 'Wissen Tech Track' },
                      { id: 'ai', label: 'AI Rubric' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setHeroTab(tab.id)}
                        className={`px-3 py-1.5 font-medium border-b-2 transition-colors ${
                          heroTab === tab.id
                            ? 'border-indigo-500 text-ink'
                            : 'border-transparent text-ink-muted hover:text-ink'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 space-y-4 bg-surface">
                    {heroTab === 'dsa' && (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ink-secondary">
                            Click any problem below to test progress tracking:
                          </span>
                          <span className="font-mono font-semibold text-ink">
                            {solvedPreviewCount} / {previewDsa.length} solved
                          </span>
                        </div>
                        <ProgressBar value={solvedPreviewCount} max={previewDsa.length} />
                        <div className="border border-border rounded-md divide-y divide-border text-xs">
                          {previewDsa.map((q) => (
                            <button
                              key={q.title}
                              type="button"
                              onClick={() =>
                                setPreviewDsa((prev) =>
                                  prev.map((item) =>
                                    item.title === q.title
                                      ? { ...item, solved: !item.solved }
                                      : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-surface-secondary/70 transition-colors text-left"
                            >
                              <span className="inline-flex items-center gap-2 font-medium text-ink">
                                {q.solved ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-ink-muted shrink-0" />
                                )}
                                <span className={q.solved ? 'line-through text-ink-muted' : ''}>
                                  {q.title}
                                </span>
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] text-ink-muted">{q.topic}</span>
                                <DifficultyBadge difficulty={q.difficulty} />
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {heroTab === 'company' && (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-ink">Wissen Technology Checklist</span>
                          <span className="font-mono text-ink-secondary">
                            {checklistDoneCount} / {previewChecklist.length} done
                          </span>
                        </div>
                        <ProgressBar value={checklistDoneCount} max={previewChecklist.length} />
                        <div className="border border-border rounded-md divide-y divide-border text-xs">
                          {previewChecklist.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                setPreviewChecklist((prev) =>
                                  prev.map((c) =>
                                    c.id === item.id ? { ...c, done: !c.done } : c
                                  )
                                )
                              }
                              className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-surface-secondary/70 transition-colors text-left"
                            >
                              <span className="inline-flex items-center gap-2">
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
                      </>
                    )}

                    {heroTab === 'ai' && (
                      <div className="space-y-3 text-xs">
                        <div className="p-3 rounded-md border border-border bg-surface-secondary/60">
                          <p className="font-mono text-[11px] text-ink-muted">SAMPLE EVALUATION</p>
                          <p className="font-medium text-ink mt-1">
                            Java · Explain HashMap collision handling &amp; Java 8 treeification.
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                          <div className="p-2.5 rounded border border-border">Accuracy: 9 / 10</div>
                          <div className="p-2.5 rounded border border-border">Clarity: 8 / 10</div>
                          <div className="p-2.5 rounded border border-border">Explanation: 9 / 10</div>
                          <div className="p-2.5 rounded border border-border">Completeness: 8 / 10</div>
                        </div>
                        <p className="text-ink-muted leading-relaxed">
                          Sign in to run live Gemini AI evaluations on your own answers and PDF resumes.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Main Product Introduction */}
        <section className="border-b border-border bg-surface-secondary/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <div className="max-w-3xl">
              <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">
                Built for Engineering Candidates
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-ink mt-2">
                One structured workspace replacing scattered spreadsheets, notes, and generic prep tools.
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed mt-3">
                Campus interview preparation breaks down when problem lists, company checklists, resume
                feedback, and mock interviews live in disconnected places. Code2Hire unifies your entire
                preparation lifecycle behind a single REST API and persistent MongoDB data model.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Feature Overview */}
        <section id="features" className="border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">Features</p>
              <h2 className="text-2xl font-semibold tracking-tight text-ink mt-2">
                Focused modules for every stage of technical hiring
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CORE_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    className="flex flex-col justify-between hover:border-border-strong transition-colors"
                  >
                    <div>
                      <div className="w-8 h-8 rounded-md border border-border bg-surface-secondary flex items-center justify-center text-ink mb-4">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-semibold text-ink">{feature.title}</h3>
                      <p className="text-xs text-ink-secondary leading-relaxed mt-2">
                        {feature.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. How Code2Hire Works */}
        <section id="workflow" className="border-b border-border bg-surface-secondary/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">Workflow</p>
              <h2 className="text-2xl font-semibold tracking-tight text-ink mt-2">
                How Code2Hire works
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-lg border border-border bg-surface hover:border-border-strong transition-colors"
                >
                  <span className="text-xs font-mono text-indigo-500">{item.step}</span>
                  <h3 className="text-sm font-semibold text-ink mt-2">{item.title}</h3>
                  <p className="text-xs text-ink-secondary leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. AI Feature Showcase */}
        <section id="ai-tools" className="border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">
                  AI Integration
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-ink">
                  Structured Resume Analysis &amp; Interactive Mock Interviews
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  All AI workflows execute through authenticated backend endpoints using server-side
                  API keys, strict PDF text extraction, and schema-validated JSON responses stored in
                  MongoDB so you can revisit every report.
                </p>
                <ul className="space-y-2.5 text-xs text-ink-secondary pt-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                    <span>
                      AI compatibility estimates are explicitly labeled as estimates—never disguised as
                      an official employer ATS score.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                    <span>
                      Mock interviews evaluate technical accuracy, explanation quality, communication
                      clarity, and completeness per answer.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-ink">Resume Analysis Output</span>
                    <Badge variant="blue">PDF + JD</Badge>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-ink-secondary">AI Compatibility Estimate</span>
                        <span className="font-mono font-medium text-ink">Structured %</span>
                      </div>
                      <ProgressBar value={78} />
                    </div>
                    <div className="pt-2 border-t border-border space-y-1.5 text-xs">
                      <p className="font-medium text-ink">Report Sections</p>
                      <p className="text-ink-secondary">• Skills Detected &amp; Missing Skills</p>
                      <p className="text-ink-secondary">• Project, Experience &amp; Education Review</p>
                      <p className="text-ink-secondary">• Weak Bullet Point Rewrites</p>
                      <p className="text-ink-secondary">• Target Role Recommendations</p>
                    </div>
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-ink">Mock Interview Rubric</span>
                    <Badge variant="green">9 Tracks</Badge>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded border border-border bg-surface-secondary">
                      <p className="text-ink-muted font-mono text-[11px]">Categories</p>
                      <p className="text-ink mt-1">
                        Java · DSA · MERN · DBMS · OS · CN · OOP · HR · Behavioral
                      </p>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <p className="font-medium text-ink">Per-Answer Evaluation</p>
                      <p className="text-ink-secondary">• Technical Accuracy (0–10)</p>
                      <p className="text-ink-secondary">• Explanation Quality (0–10)</p>
                      <p className="text-ink-secondary">• Communication Clarity (0–10)</p>
                      <p className="text-ink-secondary">• Completeness &amp; Final Summary</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* 7. DSA Preparation Showcase (Interactive Filter) */}
        <section id="dsa-preview" className="border-b border-border bg-surface-secondary/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">
                  DSA Tracker
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-ink mt-2">
                  15 core topics with 90 curated LeetCode problems
                </h2>
              </div>
              <Link to="/register">
                <Button variant="secondary" size="sm">
                  Start tracking questions
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mb-4">
              {['All', 'Arrays', 'Hashing', 'Graphs', 'Heap'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopicFilter(t)}
                  className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                    topicFilter === t
                      ? 'bg-slate-900 text-white border-transparent dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-surface text-ink-secondary border-border hover:text-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="border border-border rounded-lg bg-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                      <th className="py-2.5 px-4 font-medium">Question</th>
                      <th className="py-2.5 px-4 font-medium">Topic</th>
                      <th className="py-2.5 px-4 font-medium">Difficulty</th>
                      <th className="py-2.5 px-4 font-medium">Source</th>
                      <th className="py-2.5 px-4 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredPreviewRows.map((q) => (
                      <tr key={q.title} className="hover:bg-surface-secondary/60 transition-colors">
                        <td className="py-3 px-4 font-medium text-ink">{q.title}</td>
                        <td className="py-3 px-4 text-ink-secondary">{q.topic}</td>
                        <td className="py-3 px-4">
                          <DifficultyBadge difficulty={q.difficulty} />
                        </td>
                        <td className="py-3 px-4 font-mono text-ink-muted">{q.platform}</td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant={q.solved ? 'green' : 'neutral'}>
                            {q.solved ? 'Solved' : 'Pending'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Call-to-action */}
        <section>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="border border-border rounded-lg bg-surface-secondary p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
                  Ready to organize your placement preparation?
                </h2>
                <p className="text-sm text-ink-secondary mt-2">
                  Create your private student workspace and start tracking DSA, company checklists,
                  resume reviews, and mock interviews in one place.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/register">
                  <Button size="lg">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <Footer />
    </div>
  );
}
