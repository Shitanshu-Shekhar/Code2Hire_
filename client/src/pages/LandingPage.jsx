import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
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
      'Practice across 15 core data structures and algorithms categories with personal notes, solution URLs, and completion dates.',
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
      'Work through curated problems by topic and difficulty, save solution links, and check off company-specific checklists.',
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

const PREVIEW_QUESTIONS = [
  { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', platform: 'LeetCode', status: 'Solved' },
  { title: 'LRU Cache', topic: 'Hashing', difficulty: 'Medium', platform: 'LeetCode', status: 'Solved' },
  { title: 'Merge K Sorted Lists', topic: 'Heap', difficulty: 'Hard', platform: 'LeetCode', status: 'Pending' },
  { title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium', platform: 'LeetCode', status: 'Pending' },
];

export function LandingPage() {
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
                  <Terminal className="w-3.5 h-3.5" />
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
                    Real DB-backed progress
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-ink-secondary" />
                    Backend-secured Gemini AI
                  </span>
                </div>
              </div>

              {/* Real Application UI Preview (Workspace Snapshot) */}
              <div className="lg:col-span-6">
                <div className="border border-border rounded-lg bg-surface-secondary overflow-hidden shadow-sm">
                  <div className="px-4 py-2.5 border-b border-border bg-surface flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
                      <span className="ml-2 text-xs font-mono text-ink-muted">
                        app.code2hire / dashboard
                      </span>
                    </div>
                    <Badge variant="neutral">Live UI Preview</Badge>
                  </div>

                  <div className="p-4 space-y-4 bg-surface">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-md border border-border bg-surface-secondary/60">
                        <p className="text-[11px] text-ink-muted">DSA Solved</p>
                        <p className="text-lg font-semibold font-mono text-ink mt-1">0 / 45</p>
                        <p className="text-[11px] text-ink-muted mt-0.5">Starts at zero</p>
                      </div>
                      <div className="p-3 rounded-md border border-border bg-surface-secondary/60">
                        <p className="text-[11px] text-ink-muted">Active Streak</p>
                        <p className="text-lg font-semibold font-mono text-ink mt-1">0 days</p>
                        <p className="text-[11px] text-ink-muted mt-0.5">Tracked daily</p>
                      </div>
                      <div className="p-3 rounded-md border border-border bg-surface-secondary/60">
                        <p className="text-[11px] text-ink-muted">Mock Sessions</p>
                        <p className="text-lg font-semibold font-mono text-ink mt-1">Ready</p>
                        <p className="text-[11px] text-ink-muted mt-0.5">9 categories</p>
                      </div>
                    </div>

                    <div className="border border-border rounded-md overflow-hidden">
                      <div className="px-3 py-2 bg-surface-secondary border-b border-border flex items-center justify-between text-xs font-medium text-ink-secondary">
                        <span>Wissen Technology Track</span>
                        <span className="font-mono text-[11px]">Checklist</span>
                      </div>
                      <div className="divide-y divide-border text-xs">
                        <div className="px-3 py-2 flex items-center justify-between">
                          <span className="text-ink">Core Java &amp; Collections Internals</span>
                          <Badge variant="blue">Technical</Badge>
                        </div>
                        <div className="px-3 py-2 flex items-center justify-between">
                          <span className="text-ink">SQL Joins, Indexing &amp; Normalization</span>
                          <Badge variant="neutral">Database</Badge>
                        </div>
                        <div className="px-3 py-2 flex items-center justify-between">
                          <span className="text-ink">Arrays, Hashing &amp; Sliding Window</span>
                          <Badge variant="green">DSA</Badge>
                        </div>
                      </div>
                    </div>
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
                  <Card key={feature.title} className="flex flex-col justify-between">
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
                <div key={item.step} className="p-5 rounded-lg border border-border bg-surface">
                  <span className="text-xs font-mono text-ink-muted">{item.step}</span>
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

        {/* 7. DSA Preparation Showcase */}
        <section id="dsa-preview" className="border-b border-border bg-surface-secondary/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">
                  DSA Tracker
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-ink mt-2">
                  15 core topics with curated placement problems
                </h2>
              </div>
              <Link to="/register">
                <Button variant="secondary" size="sm">
                  Start tracking questions
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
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
                    {PREVIEW_QUESTIONS.map((q) => (
                      <tr key={q.title} className="hover:bg-surface-secondary/60 transition-colors">
                        <td className="py-3 px-4 font-medium text-ink">{q.title}</td>
                        <td className="py-3 px-4 text-ink-secondary">{q.topic}</td>
                        <td className="py-3 px-4">
                          <DifficultyBadge difficulty={q.difficulty} />
                        </td>
                        <td className="py-3 px-4 font-mono text-ink-muted">{q.platform}</td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant={q.status === 'Solved' ? 'green' : 'neutral'}>
                            {q.status}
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
