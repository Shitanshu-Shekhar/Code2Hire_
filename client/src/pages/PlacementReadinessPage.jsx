import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { readinessService } from '../services/readinessService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const TARGET_COMPANIES = [
  'General Software Engineering',
  'Wissen Technology',
  'Amazon',
  'Microsoft',
  'Google',
  'Accenture',
  'Infosys',
  'TCS',
  'Cognizant',
];

export function PlacementReadinessPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [targetCompany, setTargetCompany] = useState('Wissen Technology');
  const [jobRole, setJobRole] = useState(user?.targetRole || 'Software Engineer');

  const [liveMetrics, setLiveMetrics] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await readinessService.getOverview({ targetCompany, jobRole });
      setLiveMetrics(res.data.liveMetrics);
      setHistory(res.data.history || []);
      if (res.data.latestReport && !selectedReport) {
        setSelectedReport(res.data.latestReport);
      }
    } catch (err) {
      setError(err.message || 'Failed to load placement readiness data.');
    } finally {
      setLoading(false);
    }
  }, [targetCompany, jobRole]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setAnalyzing(true);
    setError('');
    try {
      const res = await readinessService.analyze({ targetCompany, jobRole });
      const created = res.data.report;
      setSelectedReport(created);
      setHistory((prev) => [created, ...prev]);
      notify('Placement readiness report generated and saved.');
    } catch (err) {
      setError(err.message || 'Failed to generate readiness report.');
      notify(err.message || 'Readiness analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await readinessService.deleteReport(deleteTarget._id);
      setHistory((prev) => {
        const remaining = prev.filter((r) => r._id !== deleteTarget._id);
        if (selectedReport?._id === deleteTarget._id) {
          setSelectedReport(remaining[0] || null);
        }
        return remaining;
      });
      notify('Readiness report deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message || 'Could not delete report.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeData = selectedReport || liveMetrics;
  const coverage = activeData?.assessmentCoverage || {};
  const scores = activeData?.scores || {};
  const assessedCount = [
    coverage.dsaAssessed,
    coverage.technicalAssessed,
    coverage.resumeAssessed,
    coverage.communicationAssessed,
  ].filter(Boolean).length;

  const historyChartData = [...history]
    .reverse()
    .map((item) => ({
      date: new Date(item.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      score: item.overallReadinessScore,
      company: item.targetCompany,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              AI Placement Readiness Engine
            </h1>
            <Badge variant="blue">Real DB Scoring + AI Roadmap</Badge>
          </div>
          <p className="text-xs text-ink-secondary mt-1">
            Evaluates your actual DSA progress, technical interviews, resume analysis, and
            communication scores against your target company and role.
          </p>
        </div>
      </div>

      {/* Target Selection Bar */}
      <Card>
        <form
          onSubmit={handleAnalyze}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-4">
            <Select
              label="Target Company"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
            >
              {TARGET_COMPANIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div className="sm:col-span-5">
            <Input
              label="Target Job Role"
              required
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="Software Engineer"
            />
          </div>

          <div className="sm:col-span-3">
            <Button type="submit" variant="brand" loading={analyzing} className="w-full">
              <Sparkles className="w-4 h-4" />
              {analyzing ? 'Analyzing...' : 'Generate Readiness'}
            </Button>
          </div>
        </form>
      </Card>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-xl border border-border bg-surface-secondary animate-pulse" />
      ) : (
        activeData && (
          <>
            {/* Overall Readiness + 4 Pillar Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Clean White + Blue Overall Score Card */}
              <Card className="lg:col-span-4 border-accent-border flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-accent uppercase">
                    Overall Readiness
                  </span>
                  <span className="px-2 py-0.5 rounded bg-accent-subtle border border-accent-border text-[11px] font-mono text-accent">
                    {assessedCount}/4 Pillars Assessed
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${(activeData.overallReadinessScore / 100) * 163.36} 163.36`}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-lg font-bold font-mono text-ink">
                      {activeData.overallReadinessScore}%
                    </span>
                  </div>

                  <div className="text-xs space-y-1">
                    <p className="font-semibold text-ink">{activeData.targetCompany}</p>
                    <p className="text-ink-secondary">{activeData.jobRole}</p>
                    <p className="text-[11px] font-medium text-accent">
                      {selectedReport ? 'Saved AI Assessment' : 'Live Metrics Preview'}
                    </p>
                  </div>
                </div>

                {activeData.nextRecommendedAction && (
                  <div className="p-3 rounded-lg bg-surface-secondary border border-border text-xs text-ink-secondary">
                    <span className="font-semibold text-accent block mb-0.5">
                      Next Priority:
                    </span>
                    {activeData.nextRecommendedAction}
                  </div>
                )}
              </Card>

              {/* 4 Pillar Cards */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: 'DSA Readiness (35%)',
                    assessed: coverage.dsaAssessed,
                    score: scores.dsaScore ?? 0,
                    detail: `${activeData.metricsSnapshot?.totalDsaSolved || 0} / ${activeData.metricsSnapshot?.totalDsaCatalog || 0} solved`,
                    actionLabel: 'Practice DSA',
                    actionTo: '/dsa',
                  },
                  {
                    title: 'Technical Skills (25%)',
                    assessed: coverage.technicalAssessed,
                    score: scores.technicalSkillsScore,
                    detail: `${activeData.metricsSnapshot?.completedInterviewsCount || 0} completed interviews`,
                    actionLabel: 'Take Voice Interview',
                    actionTo: '/voice-interview',
                  },
                  {
                    title: 'Resume Compatibility (20%)',
                    assessed: coverage.resumeAssessed,
                    score: scores.resumeScore,
                    detail: coverage.resumeAssessed
                      ? 'Latest PDF resume estimate'
                      : 'No PDF resume uploaded yet',
                    actionLabel: 'Analyze Resume',
                    actionTo: '/resume-analyzer',
                  },
                  {
                    title: 'Communication (20%)',
                    assessed: coverage.communicationAssessed,
                    score: scores.communicationScore,
                    detail: coverage.communicationAssessed
                      ? 'Measured from interview clarity'
                      : 'No mock interviews completed yet',
                    actionLabel: 'Start Mock Interview',
                    actionTo: '/voice-interview',
                  },
                ].map((pillar) => (
                  <Card key={pillar.title} className="flex flex-col justify-between space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-ink">{pillar.title}</p>
                        <p className="text-[11px] text-ink-muted mt-0.5">{pillar.detail}</p>
                      </div>
                      {pillar.assessed ? (
                        <span className="text-lg font-bold font-mono text-ink">
                          {pillar.score}%
                        </span>
                      ) : (
                        <Badge variant="amber">Not Assessed Yet</Badge>
                      )}
                    </div>

                    {pillar.assessed ? (
                      <ProgressBar value={pillar.score} />
                    ) : (
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-ink-muted">
                          Contributes 0% until completed
                        </span>
                        <Link to={pillar.actionTo}>
                          <Button size="sm" variant="secondary">
                            {pillar.actionLabel}
                          </Button>
                        </Link>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>

            {/* Methodology Banner */}
            <Card padding="p-4" className="bg-surface-secondary/60">
              <div className="flex items-start gap-2.5 text-xs text-ink-secondary">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-accent" />
                <div>
                  <span className="font-semibold text-ink">How This Score Is Calculated: </span>
                  {activeData.calculationMethodology}
                </div>
              </div>
            </Card>

            {/* Skill Gap Analysis & Readiness History Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <Card className="lg:col-span-6 space-y-4">
                <CardHeader
                  title="Skill Gap &amp; Weak Topics"
                  description="Computed directly from your DSA progress and resume gaps"
                />

                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-ink mb-1.5">Weakest DSA Topics</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeData.weakTopics?.length > 0 ? (
                        activeData.weakTopics.map((t) => (
                          <Badge key={t} variant="amber">
                            {t}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-ink-muted">All catalog topics completed.</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <p className="font-semibold text-ink mb-1.5">Missing Resume Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeData.missingSkills?.length > 0 ? (
                        activeData.missingSkills.map((s) => (
                          <Badge key={s} variant="red">
                            {s}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-ink-muted">
                          {coverage.resumeAssessed
                            ? 'No critical missing skills flagged.'
                            : 'Upload a PDF resume in Resume Analyzer to detect missing skills.'}
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedReport && (
                    <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                      <div>
                        <p className="font-semibold text-ink mb-1">Strengths</p>
                        <ul className="space-y-1 text-ink-secondary">
                          {selectedReport.strengths?.map((s, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-ink mb-1">Focus Weaknesses</p>
                        <ul className="space-y-1 text-ink-secondary">
                          {selectedReport.weaknesses?.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="lg:col-span-6">
                <CardHeader
                  title="Readiness Over Time"
                  description="Saved assessments across your preparation timeline"
                />
                <div className="mt-4">
                  {historyChartData.length === 0 ? (
                    <EmptyState
                      icon={Compass}
                      title="No saved readiness snapshots yet"
                      description="Click 'Generate Readiness' above to save your baseline assessment and build your personalized roadmap."
                    />
                  ) : (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={historyChartData}
                          margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, 100]}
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
                          <Line
                            type="monotone"
                            dataKey="score"
                            name="Readiness Score (%)"
                            stroke="var(--accent)"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Personalized Roadmap & Recommended Daily Tasks */}
            {selectedReport && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <Card className="lg:col-span-7">
                  <CardHeader
                    title="Personalized Preparation Roadmap"
                    description={`Tailored for ${selectedReport.targetCompany} · ${selectedReport.jobRole}`}
                  />
                  <div className="mt-4 space-y-3">
                    {selectedReport.roadmap?.map((phase, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-border bg-surface-secondary/50 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono font-semibold text-accent">
                            {phase.phase}
                          </span>
                          <span className="text-xs font-semibold text-ink">{phase.title}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {phase.focusAreas?.map((area) => (
                            <Badge key={area} variant="neutral">
                              {area}
                            </Badge>
                          ))}
                        </div>
                        {phase.targetOutcome && (
                          <p className="text-xs text-ink-secondary">{phase.targetOutcome}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="lg:col-span-5">
                  <CardHeader
                    title="Recommended Daily Tasks"
                    description="Actionable items to raise your lowest scores"
                  />
                  <div className="mt-4 space-y-2.5">
                    {selectedReport.dailyTasks?.map((t, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-border bg-surface text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant={
                              t.priority === 'High'
                                ? 'red'
                                : t.priority === 'Medium'
                                  ? 'amber'
                                  : 'neutral'
                            }
                          >
                            {t.priority}
                          </Badge>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                            <Clock className="w-3 h-3" />
                            {t.estimatedMinutes}m · {t.category}
                          </span>
                        </div>
                        <p className="font-medium text-ink">{t.task}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Saved History */}
            {history.length > 0 && (
              <Card>
                <CardHeader
                  title="Preparation History"
                  description={`${history.length} saved readiness reports`}
                />
                <div className="mt-4 divide-y divide-border">
                  {history.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => setSelectedReport(item)}
                      className={`py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 cursor-pointer text-xs transition-colors ${
                        selectedReport?._id === item._id
                          ? 'bg-surface-tertiary'
                          : 'hover:bg-surface-secondary'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-ink">
                          {item.targetCompany} · {item.jobRole}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="blue">{item.overallReadinessScore}%</Badge>
                        <button
                          type="button"
                          aria-label="Delete readiness report"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(item);
                          }}
                          className="p-1 text-ink-muted hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </>
        )
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete readiness snapshot?"
        description="This will remove the saved placement readiness report from your history."
        confirmLabel="Delete"
      />
    </div>
  );
}
