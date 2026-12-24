import { ExternalLink, Trophy } from 'lucide-react';
import {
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
import {
  CHART_AXIS_TICK,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme';

export function ContestHistorySection({
  contestsData,
  platformFilter,
  onFilterChange,
  loading = false,
}) {
  const contests = contestsData?.contests || [];
  const lcSeries = contestsData?.ratingSeries?.leetcode || [];
  const cfSeries = contestsData?.ratingSeries?.codeforces || [];

  return (
    <div className="space-y-6">
      {/* Platform Filter + Summary Counts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `All Contests (${contestsData?.totals?.totalContests || 0})` },
            { id: 'leetcode', label: `LeetCode (${contestsData?.totals?.leetcodeContests || 0})` },
            { id: 'codeforces', label: `Codeforces (${contestsData?.totals?.codeforcesContests || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                platformFilter === tab.id
                  ? 'bg-accent text-accent-ink border-transparent shadow-sm'
                  : 'bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-ink-muted">
          LeetCode and Codeforces ratings use different scales and are charted separately.
        </p>
      </div>

      {/* Dual-Platform Separate Rating Trajectory Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader
            title="LeetCode Rating Trajectory"
            description="Historical LeetCode contest rating"
          />
          <div className="h-56 mt-4">
            {lcSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center border border-dashed border-border rounded-lg text-xs text-ink-muted">
                No LeetCode contest rating history available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lcSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="dateLabel" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  />
                  <Line type="monotone" dataKey="rating" name="LC Rating" stroke="var(--accent)" strokeWidth={2} dot={{ r: 2.5, fill: 'var(--accent)' }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Codeforces Rating Trajectory"
            description="Official Codeforces rated contest progression"
          />
          <div className="h-56 mt-4">
            {cfSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center border border-dashed border-border rounded-lg text-xs text-ink-muted">
                No Codeforces contest rating history available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cfSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="dateLabel" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  />
                  <Line type="monotone" dataKey="rating" name="CF Rating" stroke="var(--chart-secondary)" strokeWidth={2} dot={cfSeries.length <= 25 ? { r: 2.5, fill: 'var(--chart-secondary)' } : false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Full Contest Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink">Contest Participation Log</h3>
            <p className="text-xs text-ink-muted">
              Rank, pre/post rating, rating delta, and problems solved where exposed by the API
            </p>
          </div>
          <Trophy className="w-4 h-4 text-ink-muted" />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-ink-muted">
            Loading contest history...
          </div>
        ) : contests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Trophy}
              title="No contest history available"
              description="Connect your LeetCode or Codeforces handle and participate in rated contests to view your complete timeline."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                  <th className="py-2.5 px-4 font-medium">Contest Name</th>
                  <th className="py-2.5 px-4 font-medium">Platform</th>
                  <th className="py-2.5 px-4 font-medium">Date</th>
                  <th className="py-2.5 px-4 font-medium">Rank</th>
                  <th className="py-2.5 px-4 font-medium">Before</th>
                  <th className="py-2.5 px-4 font-medium">After</th>
                  <th className="py-2.5 px-4 font-medium">Change</th>
                  <th className="py-2.5 px-4 font-medium text-right">Problems Solved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contests.map((c) => (
                  <tr key={`${c.platform}-${c.contestId}-${c.date}`} className="hover:bg-surface-secondary/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-ink">
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-accent hover:underline inline-flex items-center gap-1.5"
                      >
                        <span className="max-w-[260px] truncate">{c.contestName}</span>
                        <ExternalLink className="w-3 h-3 text-ink-muted shrink-0" />
                      </a>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={c.platform === 'LeetCode' ? 'amber' : 'blue'}>
                        {c.platform}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-muted whitespace-nowrap">
                      {c.date ? new Date(c.date).toLocaleDateString() : 'Not available'}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink">
                      {c.rank ? `#${c.rank.toLocaleString()}` : 'Not available'}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-secondary">
                      {c.ratingBefore ?? 'Not available'}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-ink">
                      {c.ratingAfter ?? 'Not available'}
                    </td>
                    <td className="py-3 px-4">
                      {typeof c.ratingChange === 'number' ? (
                        <Badge variant={c.ratingChange >= 0 ? 'green' : 'red'}>
                          {c.ratingChange >= 0 ? `+${c.ratingChange}` : c.ratingChange}
                        </Badge>
                      ) : (
                        <span className="text-ink-muted">Not available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-ink">
                      {c.problemsSolved !== null && c.problemsSolved !== undefined
                        ? c.totalProblems
                          ? `${c.problemsSolved} / ${c.totalProblems}`
                          : c.problemsSolved
                        : 'Not available'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
