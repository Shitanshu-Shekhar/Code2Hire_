import { ExternalLink, Award, CheckCircle2, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { ActivityHeatmap } from './ActivityHeatmap';
import {
  CHART_AXIS_TICK,
  CHART_CURSOR_BAR,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme';

export function LeetCodeSection({ connection, data, heatmapDays = [] }) {
  if (!connection?.connected) {
    return (
      <EmptyState
        title="LeetCode profile not connected"
        description="Enter and verify your public LeetCode username above to load solved problems, difficulty breakdown, contest history, and submission calendar."
      />
    );
  }

  if (!data) {
    return (
      <Card>
        <p className="text-xs text-error-ink">
          {connection.error || 'LeetCode profile data could not be loaded. Try Refresh Data.'}
        </p>
      </Card>
    );
  }

  const diffChartData = [
    { name: 'Easy', count: data.easySolved ?? 0, fill: 'var(--chart-success)' },
    { name: 'Medium', count: data.mediumSolved ?? 0, fill: 'var(--accent)' },
    { name: 'Hard', count: data.hardSolved ?? 0, fill: 'var(--chart-error)' },
  ];

  const ratingSeries = [...(data.contestHistory || [])]
    .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
    .map((item) => ({
      dateLabel: item.date
        ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        : '',
      contestName: item.contestName,
      rating: item.ratingAfter,
      rank: item.rank,
    }));

  const lcHeatmapDays = heatmapDays.map((d) => ({
    date: d.date,
    leetcode: d.leetcode,
    codeforces: d.codeforces,
    total: d.leetcode,
  }));

  return (
    <div className="space-y-6">
      {/* Identity & Error Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold text-ink">LeetCode Profile: {data.username}</h2>
          <Badge variant="blue">
            {data.globalRanking ? `Global Rank #${data.globalRanking.toLocaleString()}` : 'Rank Not available'}
          </Badge>
        </div>
        <a
          href={data.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
        >
          View on LeetCode
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {connection.error && (
        <div className="p-3 rounded-md border border-warning-border bg-warning-subtle text-xs text-warning-ink">
          Showing cached LeetCode data. Last sync reported: {connection.error}
        </div>
      )}

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Total Solved</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">{data.totalSolved ?? 0}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Easy Solved</p>
          <p className="text-xl font-bold font-mono text-success-ink mt-1">
            {data.easySolved ?? 0}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Medium Solved</p>
          <p className="text-xl font-bold font-mono text-accent mt-1">{data.mediumSolved ?? 0}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Hard Solved</p>
          <p className="text-xl font-bold font-mono text-error-ink mt-1">
            {data.hardSolved ?? 0}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Acceptance Rate</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">
            {data.acceptanceRate !== null && data.acceptanceRate !== undefined
              ? `${data.acceptanceRate}%`
              : 'Not available'}
          </p>
          <p className="text-[10px] text-ink-muted mt-0.5">
            {data.totalSubmissions ? `${data.totalSubmissions.toLocaleString()} submissions` : 'Submissions: Not available'}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Contest Rating</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">
            {data.contestRating !== null && data.contestRating !== undefined
              ? data.contestRating
              : 'Not available'}
          </p>
          <p className="text-[10px] text-ink-muted mt-0.5">
            {data.contestsAttended ? `${data.contestsAttended} contests` : 'No rated contests'}
          </p>
        </Card>
      </div>

      {/* Charts: Difficulty Distribution + Contest Rating History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader
            title="Difficulty Distribution"
            description="Easy, Medium, and Hard problems solved on LeetCode"
          />
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diffChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="name" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  cursor={CHART_CURSOR_BAR}
                />
                <Bar dataKey="count" name="Solved" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {diffChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title="LeetCode Contest Rating History"
            description={
              data.topPercentage ? `Top ${data.topPercentage}% globally` : 'Progression across attended LeetCode contests'
            }
            action={<Award className="w-4 h-4 text-ink-muted" />}
          />
          <div className="h-60 mt-4">
            {ratingSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center border border-dashed border-border rounded-lg text-xs text-ink-muted px-4 text-center">
                No attended LeetCode contest history available for this username.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ratingSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="dateLabel" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  />
                  <Line
                    type="monotone"
                    dataKey="rating"
                    name="Rating"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    dot={{ r: 3, fill: 'var(--accent)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* LeetCode Submission Activity Heatmap */}
      <Card>
        <ActivityHeatmap
          days={lcHeatmapDays}
          mode="leetcode"
          title="LeetCode Submission Activity Calendar"
          subtitle={`Total active days reported: ${data.totalActiveDays ?? 'Not available'} · Reported calendar streak: ${data.streak ?? 'Not available'}`}
        />
      </Card>

      {/* Topic Breakdown & Recent Solved */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader title="Practiced Topic Tags" description="Top LeetCode tags by problems solved" />
          <div className="mt-4 flex flex-wrap gap-2">
            {(data.topicTags || []).length === 0 ? (
              <p className="text-xs text-ink-muted">Topic breakdown not available.</p>
            ) : (
              data.topicTags.slice(0, 14).map((t) => (
                <span
                  key={t.tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface-secondary text-xs text-ink"
                >
                  <span>{t.tag}</span>
                  <span className="font-mono text-[11px] text-accent font-semibold">{t.count}</span>
                </span>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title="Recent Accepted Problems"
            description="Latest public accepted submissions exposed by LeetCode"
          />
          <div className="mt-4">
            {(data.recentSubmissions || []).length === 0 ? (
              <div className="p-4 rounded-lg border border-dashed border-border text-xs text-ink-muted flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 text-ink-muted mt-0.5" />
                <span>
                  Recent submission feed is not available or this account has no recent public accepted submissions.
                </span>
              </div>
            ) : (
              <div className="divide-y divide-border text-xs">
                {data.recentSubmissions.slice(0, 10).map((sub) => (
                  <div key={sub.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success-ink shrink-0" />
                      <a
                        href={sub.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-ink hover:text-accent hover:underline truncate inline-flex items-center gap-1"
                      >
                        {sub.title}
                        <ExternalLink className="w-3 h-3 shrink-0 text-ink-muted" />
                      </a>
                    </div>
                    <span className="font-mono text-[11px] text-ink-muted shrink-0">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'N/A'}
                    </span>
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
