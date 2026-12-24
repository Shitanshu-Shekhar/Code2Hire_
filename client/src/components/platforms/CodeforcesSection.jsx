import { CheckCircle2, ExternalLink, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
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

export function CodeforcesSection({ connection, data, heatmapDays = [] }) {
  if (!connection?.connected) {
    return (
      <EmptyState
        title="Codeforces profile not connected"
        description="Connect your Codeforces handle above to pull rating progression, contest history, problem difficulty distribution, and accepted submissions."
      />
    );
  }

  if (!data) {
    return (
      <Card>
        <p className="text-xs text-error-ink">
          {connection.error || 'Codeforces profile data could not be loaded. Try Refresh Data.'}
        </p>
      </Card>
    );
  }

  const bucketData = Object.entries(data.ratingBuckets || {}).map(([range, count]) => ({
    range,
    count,
  }));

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

  const cfHeatmapDays = heatmapDays.map((d) => ({
    date: d.date,
    leetcode: d.leetcode,
    codeforces: d.codeforces,
    total: d.codeforces,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold text-ink">Codeforces Handle: {data.username}</h2>
          {data.rank && <Badge variant="blue">{data.rank}</Badge>}
          {data.organization && <Badge variant="neutral">{data.organization}</Badge>}
        </div>
        <a
          href={data.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
        >
          View on Codeforces
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {connection.error && (
        <div className="p-3 rounded-md border border-warning-border bg-warning-subtle text-xs text-warning-ink">
          Showing cached Codeforces data. Last sync reported: {connection.error}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Current Rating</p>
          <p className="text-xl font-bold font-mono text-accent mt-1">
            {data.rating ?? 'Unrated'}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Maximum Rating</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">
            {data.maxRating ?? 'Unrated'}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Current Rank</p>
          <p className="text-sm font-semibold text-ink capitalize mt-2">
            {data.rank || 'Unrated'}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Maximum Rank</p>
          <p className="text-sm font-semibold text-ink capitalize mt-2">
            {data.maxRank || 'Unrated'}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Contests Participated</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">{data.totalContests ?? 0}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-[11px] text-ink-muted">Problems Solved</p>
          <p className="text-xl font-bold font-mono text-ink mt-1">{data.totalSolved ?? 0}</p>
          <p className="text-[10px] text-ink-muted mt-0.5">
            {data.acceptanceRate !== null ? `${data.acceptanceRate}% AC` : 'From submissions'}
          </p>
        </Card>
      </div>

      {/* Charts: Rating Progression + Problem Difficulty Buckets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Codeforces Rating Progression"
            description="Official rated contest trajectory"
            action={<TrendingUp className="w-4 h-4 text-ink-muted" />}
          />
          <div className="h-60 mt-4">
            {ratingSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center border border-dashed border-border rounded-lg text-xs text-ink-muted">
                No rated Codeforces contests recorded yet.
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
                    dot={ratingSeries.length <= 25 ? { r: 3, fill: 'var(--accent)' } : false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Problem Rating Distribution"
            description="Unique solved problems grouped by Codeforces rating"
          />
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bucketData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  cursor={CHART_CURSOR_BAR}
                />
                <Bar dataKey="count" name="Solved" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card>
        <ActivityHeatmap
          days={cfHeatmapDays}
          mode="codeforces"
          title="Codeforces Submission Activity"
          subtitle={data.dataNotes?.[0] || 'Daily Codeforces submission activity'}
        />
      </Card>

      {/* Recent Contests & Recent Accepted Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader title="Recent Codeforces Contests" description="Latest rating changes" />
          <div className="mt-4 divide-y divide-border text-xs">
            {(data.contestHistory || []).length === 0 ? (
              <p className="text-ink-muted py-4">No rated contests participated yet.</p>
            ) : (
              data.contestHistory.slice(0, 6).map((c) => (
                <div key={c.contestId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-ink hover:text-accent hover:underline truncate block"
                    >
                      {c.contestName}
                    </a>
                    <p className="text-[11px] text-ink-muted">
                      Rank #{c.rank} · {c.ratingBefore} → {c.ratingAfter}
                    </p>
                  </div>
                  <Badge variant={c.ratingChange >= 0 ? 'green' : 'red'}>
                    {c.ratingChange >= 0 ? `+${c.ratingChange}` : c.ratingChange}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader
            title="Recent Accepted Submissions"
            description="Latest AC submissions with problem ratings and languages"
          />
          <div className="mt-4 overflow-x-auto">
            {(data.recentSubmissions || []).length === 0 ? (
              <p className="text-xs text-ink-muted py-4">No accepted submissions found.</p>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-ink-muted">
                    <th className="py-2 pr-3 font-medium">Problem</th>
                    <th className="py-2 px-3 font-medium">Rating</th>
                    <th className="py-2 px-3 font-medium">Language</th>
                    <th className="py-2 pl-3 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recentSubmissions.slice(0, 10).map((sub) => (
                    <tr key={sub.id} className="hover:bg-surface-secondary/50">
                      <td className="py-2.5 pr-3">
                        <a
                          href={sub.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-ink hover:text-accent hover:underline inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-success-ink shrink-0" />
                          <span className="truncate max-w-[220px]">{sub.title}</span>
                        </a>
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        {sub.problemRating ?? 'Not available'}
                      </td>
                      <td className="py-2.5 px-3 text-ink-secondary truncate max-w-[110px]">
                        {sub.language}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-ink-muted">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
