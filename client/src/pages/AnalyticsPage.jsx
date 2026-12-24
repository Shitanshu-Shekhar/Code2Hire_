import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { FileSearch, MessageSquareCode } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { Card, CardHeader } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import {
  CHART_AXIS_TICK,
  CHART_CURSOR_BAR,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../utils/chartTheme';

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await dashboardService.getDashboard();
        setData(res.data);
      } catch (err) {
        setError(err.message || 'Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 bg-surface-tertiary rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 border border-border rounded-lg bg-surface-secondary animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <p className="text-sm text-error-ink">{error}</p>
      </Card>
    );
  }

  const {
    topicBreakdown,
    difficultyDistribution,
    weeklyActivity,
    solvedOverTime = [],
    interviewPerformanceSeries = [],
    resumeScoreSeries = [],
    companyProgress,
    stats,
  } = data;

  const difficultyChartData = [
    { name: 'Easy', solved: difficultyDistribution.Easy.solved, total: difficultyDistribution.Easy.total },
    { name: 'Medium', solved: difficultyDistribution.Medium.solved, total: difficultyDistribution.Medium.total },
    { name: 'Hard', solved: difficultyDistribution.Hard.solved, total: difficultyDistribution.Hard.total },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Preparation Analytics</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Every chart below reflects your real saved MongoDB activity across DSA, mock interviews, and resume analyses.
        </p>
      </div>

      {/* Row 1: Solved Over Time + Difficulty Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Solved Questions Over Time (14 Days)"
            description="Cumulative DSA questions solved across the last 14 days"
          />
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={solvedOverTime} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeSolved"
                  name="Cumulative Solved"
                  stroke="var(--accent)"
                  fill="var(--accent)"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Difficulty Distribution"
            description="Solved vs total catalog problems by difficulty"
          />
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyChartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  cursor={CHART_CURSOR_BAR}
                />
                <Bar dataKey="solved" name="Solved" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                <Bar dataKey="total" name="Total Catalog" fill="var(--border-strong)" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Topic Mastery + Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Topic-Wise DSA Mastery"
            description={`${stats.totalSolved} of ${stats.totalQuestionsCatalog} questions completed across 15 topics`}
          />
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topicBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 40, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={CHART_AXIS_TICK}
                />
                <YAxis
                  type="category"
                  dataKey="topic"
                  width={120}
                  tick={{ fontSize: 11, fill: 'var(--ink-secondary)' }}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  cursor={CHART_CURSOR_BAR}
                />
                <Bar dataKey="solved" name="Solved" fill="var(--accent)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Weekly Activity"
            description="Total actions logged per day over the past week"
          />
          <div className="h-80 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={CHART_AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  cursor={CHART_CURSOR_BAR}
                />
                <Bar dataKey="questionsSolved" name="DSA Solved" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="interviewsCompleted" name="Interviews" fill="var(--chart-secondary)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 3: Mock Interview Performance + Resume Analysis Score History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Mock Interview Performance"
            description="Score trajectory across completed AI interview sessions"
          />
          <div className="mt-4">
            {interviewPerformanceSeries.length === 0 ? (
              <EmptyState
                icon={MessageSquareCode}
                title="No completed interviews yet"
                description="Complete a mock interview session to track your score progression over time."
                action={
                  <Link to="/mock-interview">
                    <Button size="sm" variant="secondary">
                      Start Mock Interview
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={interviewPerformanceSeries} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                      labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Interview Score (%)"
                      stroke="var(--chart-success)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: 'var(--chart-success)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Resume Analysis History"
            description="AI compatibility estimates across uploaded resume versions"
          />
          <div className="mt-4">
            {resumeScoreSeries.length === 0 ? (
              <EmptyState
                icon={FileSearch}
                title="No resume analyses saved"
                description="Upload your PDF resume to view compatibility score trends across iterations."
                action={
                  <Link to="/resume-analyzer">
                    <Button size="sm" variant="secondary">
                      Analyze Resume
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={resumeScoreSeries} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                      labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                      cursor={CHART_CURSOR_BAR}
                    />
                    <Bar
                      dataKey="score"
                      name="Compatibility Estimate (%)"
                      fill="var(--accent)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Row 4: Company Readiness + 7-Day Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-4">
          <CardHeader
            title="Company Track Readiness"
            description="Checklist completion by company"
          />
          <div className="mt-4 space-y-3.5">
            {companyProgress.map((c) => (
              <Link key={c.companyId} to={`/companies/${c.slug}`} className="block space-y-1.5 group">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink group-hover:underline">{c.name}</span>
                  <span className="font-mono text-ink-muted">{c.percent}%</span>
                </div>
                <ProgressBar value={c.percent} />
              </Link>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader
            title="7-Day Activity Log"
            description="Daily breakdown of solved questions, mock interviews, and resume analyses"
          />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                  <th className="py-2 px-4 font-medium">Date</th>
                  <th className="py-2 px-4 font-medium">DSA Solved</th>
                  <th className="py-2 px-4 font-medium">Interviews Completed</th>
                  <th className="py-2 px-4 font-medium">Resume Analyses</th>
                  <th className="py-2 px-4 font-medium text-right">Total Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {weeklyActivity.map((day) => (
                  <tr key={day.date}>
                    <td className="py-2.5 px-4 text-ink">
                      {day.date} ({day.label})
                    </td>
                    <td className="py-2.5 px-4 text-ink-secondary">{day.questionsSolved}</td>
                    <td className="py-2.5 px-4 text-ink-secondary">{day.interviewsCompleted}</td>
                    <td className="py-2.5 px-4 text-ink-secondary">{day.resumeAnalyses}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-ink">
                      {day.totalActions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
