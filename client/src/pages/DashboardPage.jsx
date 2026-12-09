import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Code2,
  Flame,
  Target,
  MessageSquareCode,
  ArrowRight,
  ExternalLink,
  CalendarDays,
  Building2,
  FileSearch,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activityMetric, setActivityMetric] = useState('totalActions');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await dashboardService.getDashboard();
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-tertiary rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-surface-secondary border border-border rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </Card>
    );
  }

  const {
    stats,
    difficultyDistribution,
    weeklyActivity,
    recentlySolvedQuestions,
    companyProgress,
    recentInterviews,
    upcomingContests,
  } = data;

  const isBrandNewUser =
    stats.totalSolved === 0 &&
    stats.completedInterviewsCount === 0 &&
    stats.resumeAnalysesCount === 0 &&
    stats.overallProgressPercent === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Target Role: <span className="font-medium text-ink">{user?.targetRole || 'Software Engineer'}</span>
            {' · '}All metrics below are computed directly from your saved activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/dsa">
            <Button variant="secondary" size="sm">
              Practice DSA
            </Button>
          </Link>
          <Link to="/mock-interview">
            <Button size="sm">
              Start Mock Interview
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Onboarding Banner for New Accounts */}
      {isBrandNewUser && (
        <Card className="bg-surface-secondary/70">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <Badge variant="blue">Getting Started</Badge>
              <h2 className="text-sm font-semibold text-ink mt-2">
                Your workspace starts at zero—take your first placement prep step
              </h2>
              <p className="text-xs text-ink-secondary mt-1">
                Mark your first DSA problem as solved, upload your resume for an AI review, or complete a mock interview session.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link to="/dsa">
                <Button size="sm" variant="secondary">
                  <Code2 className="w-3.5 h-3.5" />
                  Open DSA Tracker
                </Button>
              </Link>
              <Link to="/resume-analyzer">
                <Button size="sm" variant="secondary">
                  <FileSearch className="w-3.5 h-3.5" />
                  Analyze Resume
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>DSA Questions Solved</span>
            <Code2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-semibold font-mono text-ink mt-2">
            {stats.totalSolved}
            <span className="text-sm font-normal text-ink-muted"> / {stats.totalQuestionsCatalog}</span>
          </p>
          <ProgressBar
            value={stats.totalSolved}
            max={stats.totalQuestionsCatalog}
            className="mt-3"
          />
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Current Streak</span>
            <Flame className="w-4 h-4" />
          </div>
          <p className="text-2xl font-semibold font-mono text-ink mt-2">
            {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs text-ink-muted mt-2">
            Active on consecutive days with coding or AI practice
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Overall Preparation</span>
            <Target className="w-4 h-4" />
          </div>
          <p className="text-2xl font-semibold font-mono text-ink mt-2">
            {stats.overallProgressPercent}%
          </p>
          <ProgressBar value={stats.overallProgressPercent} className="mt-3" />
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>AI Sessions &amp; Resumes</span>
            <MessageSquareCode className="w-4 h-4" />
          </div>
          <p className="text-2xl font-semibold font-mono text-ink mt-2">
            {stats.completedInterviewsCount + stats.resumeAnalysesCount}
          </p>
          <p className="text-xs text-ink-muted mt-2">
            {stats.completedInterviewsCount} interviews · {stats.resumeAnalysesCount} resume reports
          </p>
        </Card>
      </div>

      {/* Charts Row: Weekly Activity + Difficulty Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Weekly Coding Activity"
            description="Completed problems, resume analyses, and mock interviews over the last 7 days"
            action={
              <div className="flex items-center gap-1 rounded-md border border-border p-0.5 bg-surface-secondary text-[11px]">
                {[
                  { key: 'totalActions', label: 'All' },
                  { key: 'questionsSolved', label: 'DSA' },
                  { key: 'interviewsCompleted', label: 'Interviews' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActivityMetric(tab.key)}
                    className={`px-2 py-1 rounded transition-colors ${
                      activityMetric === tab.key
                        ? 'bg-surface text-ink font-medium shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: 'var(--ink)',
                  }}
                />
                <Bar
                  dataKey={activityMetric}
                  name={
                    activityMetric === 'questionsSolved'
                      ? 'DSA Solved'
                      : activityMetric === 'interviewsCompleted'
                        ? 'Mock Interviews'
                        : 'Total Actions'
                  }
                  fill="var(--ink)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <CardHeader
            title="Difficulty Distribution"
            description="Solved breakdown across Easy, Medium, and Hard"
          />
          <div className="space-y-4 mt-4">
            {[
              { key: 'Easy', barClass: 'bg-emerald-600 dark:bg-emerald-500' },
              { key: 'Medium', barClass: 'bg-amber-500 dark:bg-amber-400' },
              { key: 'Hard', barClass: 'bg-red-600 dark:bg-red-500' },
            ].map(({ key, barClass }) => {
              const bucket = difficultyDistribution[key];
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{key}</span>
                    <span className="font-mono text-ink-secondary">
                      {bucket.solved} / {bucket.total}
                    </span>
                  </div>
                  <ProgressBar
                    value={bucket.solved}
                    max={bucket.total}
                    barClassName={barClass}
                  />
                </div>
              );
            })}
          </div>
          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs">
            <span className="text-ink-muted">Explore full topic mastery</span>
            <Link to="/analytics" className="font-medium text-ink hover:underline">
              View analytics →
            </Link>
          </div>
        </Card>
      </div>

      {/* Company Prep + Recently Solved */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Company Preparation Progress"
            description="Checklist completion across target hiring tracks"
            action={
              <Link to="/companies" className="text-xs font-medium text-ink hover:underline">
                All companies
              </Link>
            }
          />
          <div className="mt-4 space-y-3">
            {companyProgress.slice(0, 6).map((company) => (
              <Link
                key={company.companyId}
                to={`/companies/${company.slug}`}
                className="block p-2.5 -mx-2 rounded-md hover:bg-surface-secondary transition-colors"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-ink inline-flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-ink-muted" />
                    {company.name}
                  </span>
                  <span className="font-mono text-ink-secondary">
                    {company.completedCount}/{company.totalChecklistCount} ({company.percent}%)
                  </span>
                </div>
                <ProgressBar value={company.percent} />
              </Link>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Recently Solved Questions"
            description="Latest completed DSA problems"
            action={
              <Link to="/dsa" className="text-xs font-medium text-ink hover:underline">
                DSA Tracker
              </Link>
            }
          />
          <div className="mt-4">
            {recentlySolvedQuestions.length === 0 ? (
              <EmptyState
                icon={Code2}
                title="No solved problems yet"
                description="Mark your first DSA question as solved to start building your streak and activity log."
                action={
                  <Link to="/dsa">
                    <Button size="sm" variant="secondary">
                      Browse DSA Questions
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {recentlySolvedQuestions.map((item) => (
                  <div
                    key={item.questionId}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <a
                        href={item.problemUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-ink hover:underline inline-flex items-center gap-1 truncate"
                      >
                        {item.title}
                        <ExternalLink className="w-3 h-3 shrink-0 text-ink-muted" />
                      </a>
                      <p className="text-ink-muted mt-0.5">
                        {item.topic} · {item.platform}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <DifficultyBadge difficulty={item.difficulty} />
                      {item.solvedAt && (
                        <span className="font-mono text-[11px] text-ink-muted">
                          {new Date(item.solvedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent AI Interviews + Upcoming Contests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Recent AI Interview Sessions"
            description="Your latest mock interviews and scores"
            action={
              <Link to="/mock-interview" className="text-xs font-medium text-ink hover:underline">
                New session
              </Link>
            }
          />
          <div className="mt-4">
            {recentInterviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareCode}
                title="No interview sessions yet"
                description="Run a structured AI mock interview in Java, DSA, MERN, DBMS, OS, CN, OOP, or HR."
                action={
                  <Link to="/mock-interview">
                    <Button size="sm" variant="secondary">
                      Start Mock Interview
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {recentInterviews.map((session) => (
                  <Link
                    key={session._id}
                    to={`/mock-interview?session=${session._id}`}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-surface-secondary/50 -mx-2 px-2 rounded transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">
                        {session.category} · {session.jobRole}
                      </p>
                      <p className="text-ink-muted mt-0.5">
                        {session.difficulty} · {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      {session.status === 'completed' ? (
                        <Badge variant="green">{session.overallScore}%</Badge>
                      ) : (
                        <Badge variant="amber">In Progress</Badge>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Upcoming Contests"
            description="Live schedule from LeetCode, Codeforces, and CodeChef"
            action={
              <Link to="/contests" className="text-xs font-medium text-ink hover:underline">
                Full calendar
              </Link>
            }
          />
          <div className="mt-4">
            {upcomingContests.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No live contests loaded"
                description="Visit the Contest Calendar to fetch or refresh live schedules from LeetCode, Codeforces, and CodeChef."
                action={
                  <Link to="/contests">
                    <Button size="sm" variant="secondary">
                      Open Contests
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {upcomingContests.map((contest) => (
                  <div
                    key={contest.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <a
                        href={contest.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-ink hover:underline inline-flex items-center gap-1 truncate"
                      >
                        {contest.title}
                        <ExternalLink className="w-3 h-3 shrink-0 text-ink-muted" />
                      </a>
                      <p className="text-ink-muted mt-0.5">
                        {new Date(contest.startTime).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="neutral">{contest.platform}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
