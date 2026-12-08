import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import { Card, CardHeader } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';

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
    return <div className="text-xs font-mono text-ink-muted py-12 text-center">Loading analytics...</div>;
  }

  if (error) {
    return (
      <Card>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </Card>
    );
  }

  const { topicBreakdown, weeklyActivity, companyProgress, stats } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Preparation Analytics</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Topic-wise DSA mastery, weekly coding cadence, and company checklist readiness from real records.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8">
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
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                />
                <YAxis
                  type="category"
                  dataKey="topic"
                  width={120}
                  tick={{ fontSize: 11, fill: 'var(--ink-secondary)' }}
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
                <Bar dataKey="solved" name="Solved" fill="var(--ink)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader
            title="Company Track Readiness"
            description="Checklist completion by company"
          />
          <div className="mt-4 space-y-3.5">
            {companyProgress.map((c) => (
              <div key={c.companyId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{c.name}</span>
                  <span className="font-mono text-ink-muted">{c.percent}%</span>
                </div>
                <ProgressBar value={c.percent} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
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
  );
}
