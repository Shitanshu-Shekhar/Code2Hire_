import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { contestService } from '../services/contestService';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

function formatCountdown(targetIso, nowMs) {
  const diffMs = new Date(targetIso).getTime() - nowMs;
  if (diffMs <= 0) return 'Live / Starting';
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

export function ContestsPage() {
  const [contests, setContests] = useState([]);
  const [sources, setSources] = useState({});
  const [fetchedAt, setFetchedAt] = useState(null);
  const [platform, setPlatform] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const loadContests = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await contestService.getContests({
          platform: platform || undefined,
          refresh: forceRefresh ? 'true' : undefined,
        });
        setContests(res.data.contests);
        setSources(res.data.sources || {});
        setFetchedAt(res.data.fetchedAt);
      } catch (err) {
        setError(err.message || 'Unable to load upcoming contests.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [platform]
  );

  useEffect(() => {
    loadContests(false);
  }, [loadContests]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Coding Contest Calendar</h1>
          <p className="text-xs text-ink-secondary mt-1">
            Live upcoming contests fetched from LeetCode, Codeforces, and CodeChef public endpoints.
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          loading={refreshing}
          onClick={() => loadContests(true)}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh live feed
        </Button>
      </div>

      {/* Platform Filter + Source Health */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['', 'LeetCode', 'Codeforces', 'CodeChef'].map((p) => (
            <button
              key={p || 'all'}
              type="button"
              onClick={() => setPlatform(p)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                platform === p
                  ? 'bg-slate-900 text-white border-transparent dark:bg-zinc-100 dark:text-zinc-950'
                  : 'bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-secondary'
              }`}
            >
              {p || 'All Platforms'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {Object.entries(sources).map(([name, state]) => (
            <Badge key={name} variant={state === 'live' ? 'green' : 'amber'}>
              {name}: {state}
            </Badge>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-ink-muted">
            Fetching live contest schedules...
          </div>
        ) : contests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarDays}
              title="No upcoming contests returned"
              description="Live platform feeds returned no matching upcoming contests right now. Try refreshing or switching platforms."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                  <th className="py-2.5 px-4 font-medium">Contest</th>
                  <th className="py-2.5 px-4 font-medium">Platform</th>
                  <th className="py-2.5 px-4 font-medium">Start Time</th>
                  <th className="py-2.5 px-4 font-medium">Duration</th>
                  <th className="py-2.5 px-4 font-medium">Countdown</th>
                  <th className="py-2.5 px-4 font-medium text-right">Official Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contests.map((contest) => (
                  <tr key={contest.id} className="hover:bg-surface-secondary/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-ink">{contest.title}</td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          contest.platform === 'LeetCode'
                            ? 'amber'
                            : contest.platform === 'Codeforces'
                              ? 'blue'
                              : 'neutral'
                        }
                      >
                        {contest.platform}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-ink-secondary">
                      {new Date(contest.startTime).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-muted">
                      {contest.durationMinutes} min
                    </td>
                    <td className="py-3 px-4 font-mono text-ink">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-ink-muted" />
                        {formatCountdown(contest.startTime, nowMs)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={contest.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-ink hover:underline"
                      >
                        Open
                        <ExternalLink className="w-3 h-3 text-ink-muted" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {fetchedAt && (
        <p className="text-[11px] font-mono text-ink-muted">
          Last synced: {new Date(fetchedAt).toLocaleString()} · Never fabricated; unavailable platforms are omitted transparently.
        </p>
      )}
    </div>
  );
}
