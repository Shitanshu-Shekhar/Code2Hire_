import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  Code2,
  ExternalLink,
  RefreshCw,
  Settings2,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { platformService } from '../services/platformService';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { PlatformConnectionCard } from '../components/platforms/PlatformConnectionCard';
import { ActivityHeatmap } from '../components/platforms/ActivityHeatmap';
import { LeetCodeSection } from '../components/platforms/LeetCodeSection';
import { CodeforcesSection } from '../components/platforms/CodeforcesSection';
import { ContestHistorySection } from '../components/platforms/ContestHistorySection';
import { PerformanceInsightsSection } from '../components/platforms/PerformanceInsightsSection';
import {
  CHART_AXIS_TICK,
  CHART_CURSOR_BAR,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
  renderChartLegendText,
} from '../utils/chartTheme';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'leetcode', label: 'LeetCode Profile' },
  { id: 'codeforces', label: 'Codeforces Profile' },
  { id: 'contests', label: 'Contest History' },
  { id: 'insights', label: 'Performance Insights' },
];

const RANGE_OPTIONS = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

export function CompetitiveHubPage() {
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [range, setRange] = useState('30d');
  const [overview, setOverview] = useState(null);
  const [contestsData, setContestsData] = useState(null);
  const [contestPlatformFilter, setContestPlatformFilter] = useState('all');
  const [insights, setInsights] = useState(null);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [loadingContests, setLoadingContests] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showConnector, setShowConnector] = useState(false);
  const [disconnectTarget, setDisconnectTarget] = useState('');
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async (selectedRange = range) => {
    setError('');
    try {
      const res = await platformService.getOverview(selectedRange);
      setOverview(res.data);
      const anyConnected =
        res.data?.connections?.leetcode?.connected ||
        res.data?.connections?.codeforces?.connected;
      if (!anyConnected) {
        setShowConnector(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to load Competitive Programming Hub.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  const loadContests = useCallback(async (filter = contestPlatformFilter) => {
    setLoadingContests(true);
    try {
      const res = await platformService.getContests(filter);
      setContestsData(res.data);
    } catch (err) {
      notify(err.message || 'Failed to load contest history.', 'error');
    } finally {
      setLoadingContests(false);
    }
  }, [contestPlatformFilter, notify]);

  const loadInsights = useCallback(async (refreshAI = false) => {
    if (refreshAI) setLoadingAI(true);
    try {
      const res = await platformService.getInsights(refreshAI);
      setInsights(res.data);
    } catch (err) {
      notify(err.message || 'Failed to compute insights.', 'error');
    } finally {
      setLoadingAI(false);
    }
  }, [notify]);

  useEffect(() => {
    loadOverview(range);
  }, [loadOverview, range]);

  useEffect(() => {
    if (activeTab === 'contests') {
      loadContests(contestPlatformFilter);
    } else if (activeTab === 'insights') {
      loadInsights(false);
    }
  }, [activeTab, contestPlatformFilter, loadContests, loadInsights]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const res = await platformService.sync('all');
      setOverview(res.data);
      const syncErrs = [
        res.data?.syncResults?.leetcodeError,
        res.data?.syncResults?.codeforcesError,
      ].filter(Boolean);
      if (syncErrs.length > 0) {
        notify(`Partial sync issue: ${syncErrs.join(' ')}`, 'error');
      } else {
        notify('Live data synchronized from connected platforms.');
      }
      if (activeTab === 'contests') loadContests(contestPlatformFilter);
      if (activeTab === 'insights') loadInsights(false);
    } catch (err) {
      notify(err.message || 'Refresh failed.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    if (!disconnectTarget) return;
    setDisconnecting(true);
    try {
      const res = await platformService.disconnect(disconnectTarget);
      setOverview(res.data);
      notify(`Disconnected ${disconnectTarget} profile.`);
      setDisconnectTarget('');
      if (activeTab === 'contests') loadContests(contestPlatformFilter);
      if (activeTab === 'insights') loadInsights(false);
    } catch (err) {
      notify(err.message || 'Could not disconnect profile.', 'error');
    } finally {
      setDisconnecting(false);
    }
  };

  const connections = overview?.connections;
  const summary = overview?.summary;
  const anyConnected =
    connections?.leetcode?.connected || connections?.codeforces?.connected;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Competitive Programming Hub
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Unified performance analyzer across LeetCode and Codeforces with official &amp; public data caching.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {connections?.lastSyncedAt && (
            <span className="text-[11px] font-mono text-ink-muted mr-1">
              Last sync: {new Date(connections.lastSyncedAt).toLocaleString()}
            </span>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowConnector((prev) => !prev)}
          >
            <Settings2 className="w-3.5 h-3.5" />
            {showConnector ? 'Hide Connections' : 'Manage Connections'}
          </Button>
          {anyConnected && (
            <Button
              size="sm"
              variant="brand"
              loading={syncing}
              onClick={handleManualSync}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Data
            </Button>
          )}
        </div>
      </div>

      {/* Connection Manager Panel */}
      {showConnector && (
        <PlatformConnectionCard
          connections={connections}
          onConnected={(newOverview) => {
            setOverview(newOverview);
            if (activeTab === 'contests') loadContests(contestPlatformFilter);
            if (activeTab === 'insights') loadInsights(false);
          }}
          onDisconnectRequest={(platform) => setDisconnectTarget(platform)}
          notify={notify}
        />
      )}

      {error && (
        <div className="p-3 rounded-md border border-error-border bg-error-subtle text-xs text-error-ink">
          {error}
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabChange(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-t-md border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-accent text-accent bg-accent-subtle/50'
                : 'border-transparent text-ink-secondary hover:text-ink hover:bg-surface-secondary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 rounded-lg border border-border bg-surface animate-pulse" />
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            !anyConnected ? (
              <EmptyState
                icon={Trophy}
                title="Connect your LeetCode or Codeforces handle"
                description="Use the connection panel above to verify and link your public handles. Code2Hire never asks for passwords or session cookies."
              />
            ) : (
              <div className="space-y-6">
                {/* Interactive Timeframe Filter Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {RANGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRange(opt.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          range === opt.id
                            ? 'bg-accent text-accent-ink border-transparent shadow-sm'
                            : 'bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-secondary'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <Link
                      to="/cp-contests"
                      className="text-accent hover:underline font-medium inline-flex items-center gap-1"
                    >
                      Open dedicated Contest History page →
                    </Link>
                  </div>
                </div>

                {/* Top KPI Summary Cards (Never combining ratings!) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Combined Solved</span>
                      <span className="w-7 h-7 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center">
                        <Code2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="text-2xl font-bold font-mono text-ink mt-2">
                      {summary?.combinedTotalSolved ?? 0}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1.5">
                      {summary?.duplicateCountDetected > 0
                        ? `${summary.duplicateCountDetected} duplicate title(s) deducted`
                        : 'Across connected platforms (LC + CF)'}
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>LeetCode Contest Rating</span>
                      <Badge variant={connections?.leetcode?.connected ? 'blue' : 'neutral'}>
                        {connections?.leetcode?.connected ? 'LC' : 'Off'}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold font-mono text-ink mt-2">
                      {connections?.leetcode?.connected
                        ? (summary?.leetcodeRating ?? 'Not available')
                        : 'Not connected'}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1.5">
                      {connections?.leetcode?.connected
                        ? `${summary?.leetcodeSolved ?? 0} problems solved`
                        : 'Link LeetCode handle to track'}
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Codeforces Rating</span>
                      <Badge variant={connections?.codeforces?.connected ? 'blue' : 'neutral'}>
                        {connections?.codeforces?.connected ? 'CF' : 'Off'}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold font-mono text-accent mt-2">
                      {connections?.codeforces?.connected
                        ? (summary?.codeforcesRating ?? 'Unrated')
                        : 'Not connected'}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1.5 capitalize">
                      {connections?.codeforces?.connected
                        ? `${summary?.codeforcesRank || 'Unrated'} · Max ${summary?.codeforcesMaxRating ?? 'N/A'}`
                        : 'Link Codeforces handle to track'}
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Total Contests</span>
                      <span className="w-7 h-7 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center">
                        <Award className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="text-2xl font-bold font-mono text-ink mt-2">
                      {summary?.totalContests ?? 0}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1.5">
                      {summary?.periodSubmissions ?? 0} submissions in selected window
                    </p>
                  </Card>
                </div>

                {/* Activity Series + Platform Comparison Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <Card className="lg:col-span-7">
                    <CardHeader
                      title="Submission Activity Over Time"
                      description={`Submissions grouped by selected range (${RANGE_OPTIONS.find((r) => r.id === range)?.label})`}
                      action={<Activity className="w-4 h-4 text-ink-muted" />}
                    />
                    <div className="h-64 mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={overview?.activitySeries || []}
                          margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                          <XAxis dataKey="label" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={CHART_TOOLTIP_STYLE}
                            itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                            labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                            cursor={CHART_CURSOR_BAR}
                          />
                          <Legend wrapperStyle={{ fontSize: '11px' }} formatter={renderChartLegendText} />
                          <Bar dataKey="leetcode" name="LeetCode" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={26} />
                          <Bar dataKey="codeforces" name="Codeforces" fill="var(--chart-secondary)" radius={[4, 4, 0, 0]} maxBarSize={26} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="lg:col-span-5">
                    <CardHeader
                      title="Platform-wise Comparison"
                      description="Difficulty tier distribution across LeetCode and Codeforces"
                    />
                    <div className="h-64 mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={overview?.platformComparison || []}
                          margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                          <XAxis dataKey="platform" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={CHART_TOOLTIP_STYLE}
                            itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                            labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                            cursor={CHART_CURSOR_BAR}
                          />
                          <Legend wrapperStyle={{ fontSize: '11px' }} formatter={renderChartLegendText} />
                          <Bar dataKey="easy" name="Easy" fill="var(--chart-success)" radius={[3, 3, 0, 0]} maxBarSize={24} />
                          <Bar dataKey="medium" name="Medium" fill="var(--accent)" radius={[3, 3, 0, 0]} maxBarSize={24} />
                          <Bar dataKey="hard" name="Hard" fill="var(--chart-error)" radius={[3, 3, 0, 0]} maxBarSize={24} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>

                {/* GitHub-style Combined Heatmap */}
                <Card>
                  <ActivityHeatmap
                    days={overview?.heatmap || []}
                    mode="total"
                    title="Unified Coding Activity Heatmap"
                    subtitle="Combined daily submission count across LeetCode & Codeforces"
                  />
                </Card>

                {/* Recent Cross-Platform Activity Table */}
                <Card padding="p-0" className="overflow-hidden">
                  <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">Recent Accepted Activity</h3>
                      <p className="text-xs text-ink-muted">
                        Filtered to {RANGE_OPTIONS.find((r) => r.id === range)?.label.toLowerCase()}
                      </p>
                    </div>
                  </div>
                  {(overview?.recentActivity || []).length === 0 ? (
                    <p className="p-6 text-xs text-ink-muted text-center">
                      No public accepted submissions found in this timeframe.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                            <th className="py-2.5 px-4 font-medium">Problem</th>
                            <th className="py-2.5 px-4 font-medium">Platform</th>
                            <th className="py-2.5 px-4 font-medium">Rating / Meta</th>
                            <th className="py-2.5 px-4 font-medium text-right">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {overview.recentActivity.map((item) => (
                            <tr key={`${item.platform}-${item.id}`} className="hover:bg-surface-secondary/50">
                              <td className="py-2.5 px-4">
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-ink hover:text-accent hover:underline inline-flex items-center gap-1.5"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-success-ink shrink-0" />
                                  <span>{item.title}</span>
                                  <ExternalLink className="w-3 h-3 text-ink-muted shrink-0" />
                                </a>
                              </td>
                              <td className="py-2.5 px-4">
                                <Badge variant={item.platform === 'LeetCode' ? 'amber' : 'blue'}>
                                  {item.platform}
                                </Badge>
                              </td>
                              <td className="py-2.5 px-4 font-mono text-ink-muted">
                                {item.problemRating
                                  ? `Rating ${item.problemRating}`
                                  : item.language || 'Accepted'}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-ink-muted">
                                {item.submittedAt
                                  ? new Date(item.submittedAt).toLocaleDateString()
                                  : 'N/A'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            )
          )}

          {/* TAB 2: LEETCODE PROFILE */}
          {activeTab === 'leetcode' && (
            <LeetCodeSection
              connection={connections?.leetcode}
              data={overview?.leetcodeData}
              heatmapDays={overview?.heatmap || []}
            />
          )}

          {/* TAB 3: CODEFORCES PROFILE */}
          {activeTab === 'codeforces' && (
            <CodeforcesSection
              connection={connections?.codeforces}
              data={overview?.codeforcesData}
              heatmapDays={overview?.heatmap || []}
            />
          )}

          {/* TAB 4: CONTEST HISTORY */}
          {activeTab === 'contests' && (
            <ContestHistorySection
              contestsData={contestsData}
              platformFilter={contestPlatformFilter}
              onFilterChange={setContestPlatformFilter}
              loading={loadingContests}
            />
          )}

          {/* TAB 5: PERFORMANCE INSIGHTS */}
          {activeTab === 'insights' && (
            <PerformanceInsightsSection
              insights={insights}
              loadingAI={loadingAI}
              onGenerateAI={() => loadInsights(true)}
            />
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(disconnectTarget)}
        onClose={() => setDisconnectTarget('')}
        onConfirm={handleConfirmDisconnect}
        loading={disconnecting}
        title={`Disconnect ${disconnectTarget === 'leetcode' ? 'LeetCode' : 'Codeforces'} profile?`}
        description="This removes your linked handle and cached stats from Code2Hire. Your external account is unaffected."
        confirmLabel="Disconnect"
      />
    </div>
  );
}
