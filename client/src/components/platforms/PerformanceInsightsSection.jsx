import { Activity, AlertTriangle, Brain, Sparkles, TrendingUp } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { EmptyState } from '../ui/EmptyState';

export function PerformanceInsightsSection({
  insights,
  loadingAI = false,
  onGenerateAI,
}) {
  if (!insights?.connected || !insights.algorithmicSummary) {
    return (
      <EmptyState
        icon={Brain}
        title="Connect a platform to unlock performance insights"
        description="Once LeetCode or Codeforces data is synced, Code2Hire analyzes your topic coverage, difficulty balance, coding consistency, and contest trends."
      />
    );
  }

  const summary = insights.algorithmicSummary;
  const diff = summary.difficultySummary || { easy: 0, medium: 0, hard: 0, totalClassified: 0 };

  return (
    <div className="space-y-6">
      {/* Row 1: Topic Mastery vs Weak Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Most Practiced Topics"
            description="Aggregated problem counts across connected platforms"
          />
          <div className="mt-4 space-y-3">
            {(summary.mostPracticedTopics || []).length === 0 ? (
              <p className="text-xs text-ink-muted">No topic tags available yet.</p>
            ) : (
              summary.mostPracticedTopics.map((item) => {
                const maxVal = summary.mostPracticedTopics[0]?.solvedCount || 1;
                return (
                  <div key={item.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{item.topic}</span>
                      <span className="font-mono text-ink-muted">{item.solvedCount} solved</span>
                    </div>
                    <ProgressBar value={item.solvedCount} max={maxVal} />
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Weak Areas & Difficulty Balance"
            description="Identified directly from lower-volume tags and tier distribution"
            action={<AlertTriangle className="w-4 h-4 text-amber-500" />}
          />
          <div className="mt-4 space-y-4">
            {/* Difficulty Balance */}
            <div className="p-3.5 rounded-lg border border-border bg-surface-secondary/60 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">Combined Difficulty Mix</span>
                <span className="font-mono text-ink-muted">{diff.totalClassified} classified</span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-2 rounded bg-surface border border-border">
                  <span className="text-[10px] text-ink-muted block">{'Easy / <=1100'}</span>
                  <strong className="text-emerald-600 dark:text-emerald-400">{diff.easy}</strong>
                </div>
                <div className="p-2 rounded bg-surface border border-border">
                  <span className="text-[10px] text-ink-muted block">Medium / 12-1500</span>
                  <strong className="text-accent">{diff.medium}</strong>
                </div>
                <div className="p-2 rounded bg-surface border border-border">
                  <span className="text-[10px] text-ink-muted block">Hard / 1600+</span>
                  <strong className="text-red-600 dark:text-red-400">{diff.hard}</strong>
                </div>
              </div>
            </div>

            {(summary.struggleAreas || []).length > 0 ? (
              <ul className="space-y-2 text-xs text-ink-secondary">
                {summary.struggleAreas.map((note, idx) => (
                  <li key={idx} className="p-2.5 rounded-md border border-border bg-surface">
                    {note}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">
                No major tier imbalance detected in currently classified submissions.
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Row 2: Coding Consistency & Contest Rating Momentum */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader
            title="Coding Consistency (30-Day Window)"
            description="Comparison against the prior 30-day window"
            action={<Activity className="w-4 h-4 text-accent" />}
          />
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-border bg-surface-secondary">
              <p className="text-[11px] text-ink-muted">Active Days (30d)</p>
              <p className="text-lg font-bold font-mono text-ink mt-1">
                {summary.consistency?.activeDaysLast30 ?? 0} / 30
              </p>
            </div>
            <div className="p-3 rounded-lg border border-border bg-surface-secondary">
              <p className="text-[11px] text-ink-muted">Submissions (30d)</p>
              <p className="text-lg font-bold font-mono text-ink mt-1">
                {summary.consistency?.submissionsLast30 ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-lg border border-border bg-surface-secondary">
              <p className="text-[11px] text-ink-muted">30d Volume Shift</p>
              <p className="text-lg font-bold font-mono text-ink mt-1">
                {summary.consistency?.volumeDeltaPercent !== null &&
                summary.consistency?.volumeDeltaPercent !== undefined
                  ? `${summary.consistency.volumeDeltaPercent >= 0 ? '+' : ''}${summary.consistency.volumeDeltaPercent}%`
                  : 'Not available'}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Contest Rating Momentum"
            description="Net rating delta across latest 5 contests per platform"
            action={<TrendingUp className="w-4 h-4 text-accent" />}
          />
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[summary.contestTrends?.leetcode, summary.contestTrends?.codeforces].map((trend, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-border bg-surface-secondary space-y-1"
              >
                <p className="font-semibold text-ink">
                  {idx === 0 ? 'LeetCode Contests' : 'Codeforces Contests'}
                </p>
                {trend ? (
                  <>
                    <p className="text-ink-muted">
                      Latest rating: <strong className="font-mono text-ink">{trend.latestRating ?? 'N/A'}</strong>
                    </p>
                    <p className="text-ink-muted">
                      Last 5 net delta:{' '}
                      <strong
                        className={`font-mono ${
                          trend.netChangeRecent5 >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {trend.netChangeRecent5 >= 0 ? `+${trend.netChangeRecent5}` : trend.netChangeRecent5}
                      </strong>
                    </p>
                  </>
                ) : (
                  <p className="text-ink-muted">No contest rating data synced.</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3: AI-Generated Recommendations (Clearly Labeled) */}
      <Card className="border-accent-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="blue">AI-Generated Recommendations</Badge>
              {insights.aiGeneratedAt && (
                <span className="text-[11px] font-mono text-ink-muted">
                  Updated {new Date(insights.aiGeneratedAt).toLocaleString()}
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-ink mt-2">
              Personalized Competitive Programming Action Plan
            </h3>
            <p className="text-xs text-ink-secondary mt-0.5">
              Generated strictly from your synced LeetCode and Codeforces statistics via Gemini AI.
            </p>
          </div>
          <Button
            size="sm"
            variant="brand"
            loading={loadingAI}
            onClick={onGenerateAI}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {insights.aiRecommendations ? 'Refresh AI Insights' : 'Generate AI Insights'}
          </Button>
        </div>

        {insights.aiError && (
          <div className="mt-4 p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {insights.aiError}
          </div>
        )}

        {insights.aiRecommendations?.length > 0 ? (
          <div className="mt-4 space-y-3">
            {insights.aiSummary && (
              <p className="p-3 rounded-lg border border-border bg-surface-secondary text-xs text-ink-secondary leading-relaxed">
                {insights.aiSummary}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {insights.aiRecommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-border bg-surface space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{rec.title}</span>
                    <Badge
                      variant={
                        rec.priority === 'High'
                          ? 'red'
                          : rec.priority === 'Medium'
                            ? 'amber'
                            : 'neutral'
                      }
                    >
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-[11px] font-mono text-accent">{rec.focusArea}</p>
                  {rec.rationale && <p className="text-ink-muted leading-relaxed">{rec.rationale}</p>}
                  {rec.actionPlan && (
                    <p className="text-ink-secondary pt-1 border-t border-border leading-relaxed">
                      <strong className="text-ink">Next 7–14 days:</strong> {rec.actionPlan}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 p-4 rounded-lg border border-dashed border-border text-xs text-ink-muted">
            Click &ldquo;Generate AI Insights&rdquo; to request personalized coaching recommendations grounded in your synced platform performance.
          </div>
        )}
      </Card>
    </div>
  );
}
