import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  MessageSquareCode,
  Play,
  Send,
  Trash2,
} from 'lucide-react';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const DEFAULT_META = {
  categories: ['Java', 'DSA', 'MERN Stack', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP', 'HR', 'Behavioral'],
  experienceLevels: ['Internship / Fresher', 'Entry Level (0-1 yrs)', 'Junior (1-3 yrs)'],
  difficulties: ['Easy', 'Medium', 'Hard'],
};

export function MockInterviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const [meta, setMeta] = useState(DEFAULT_META);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [answers, setAnswers] = useState([]);

  const [config, setConfig] = useState({
    jobRole: 'Software Engineer',
    experienceLevel: 'Internship / Fresher',
    difficulty: 'Medium',
    category: 'Java',
    totalQuestions: 5,
  });

  const [answerText, setAnswerText] = useState('');
  const [starting, setStarting] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [metaRes, listRes] = await Promise.all([
          interviewService.getMeta(),
          interviewService.listSessions(),
        ]);
        setMeta(metaRes.data);
        setSessions(listRes.data.sessions);

        const requestedId = searchParams.get('session');
        if (requestedId) {
          const detail = await interviewService.getSession(requestedId);
          setActiveSession(detail.data.session);
          setAnswers(detail.data.answers);
        }
      } catch {
        // ignore initial load error
      }
    })();
  }, []);

  const selectSession = async (sessionId) => {
    setError('');
    try {
      const res = await interviewService.getSession(sessionId);
      setActiveSession(res.data.session);
      setAnswers(res.data.answers);
      setSearchParams({ session: sessionId });
    } catch (err) {
      setError(err.message || 'Could not load interview session.');
    }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setStarting(true);
    try {
      const res = await interviewService.startSession({
        ...config,
        totalQuestions: Number(config.totalQuestions),
      });
      const { session, answers: initialAnswers } = res.data;
      setSessions((prev) => [session, ...prev]);
      setActiveSession(session);
      setAnswers(initialAnswers);
      setAnswerText('');
      setSearchParams({ session: session._id });
      notify(`Started ${config.category} mock interview.`);
    } catch (err) {
      setError(err.message || 'Failed to start AI mock interview.');
      notify(err.message || 'Could not start interview.', 'error');
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!activeSession || !answerText.trim()) return;
    const pendingQuestion = answers.find((a) => !a.evaluation);
    if (!pendingQuestion) return;

    setError('');
    setSubmittingAnswer(true);
    try {
      const res = await interviewService.submitAnswer(activeSession._id, {
        questionNumber: pendingQuestion.questionNumber,
        answerText: answerText.trim(),
      });

      const updatedSession = res.data.session;
      setActiveSession(updatedSession);
      setAnswers(res.data.answers);
      setAnswerText('');
      setSessions((prev) =>
        prev.map((s) => (s._id === updatedSession._id ? updatedSession : s))
      );
      notify(
        updatedSession.status === 'completed'
          ? 'Interview completed! Final report generated.'
          : `Question ${pendingQuestion.questionNumber} evaluated.`
      );
    } catch (err) {
      setError(err.message || 'Failed to evaluate answer.');
      notify(err.message || 'Answer evaluation failed.', 'error');
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const confirmDeleteSession = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await interviewService.deleteSession(deleteTarget._id);
      setSessions((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      if (activeSession?._id === deleteTarget._id) {
        setActiveSession(null);
        setAnswers([]);
        setSearchParams({});
      }
      notify('Interview session deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message || 'Failed to delete session.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const currentQuestion = answers.find((a) => !a.evaluation);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">AI Mock Interview</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Interactive technical and behavioral interviews powered by backend Gemini AI with rubric scoring.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: New Session + History */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader title="Configure Interview" description="Select role, difficulty & track" />
            <form onSubmit={handleStart} className="space-y-3.5 mt-4">
              <Input
                label="Job role"
                required
                value={config.jobRole}
                onChange={(e) => setConfig((p) => ({ ...p, jobRole: e.target.value }))}
              />

              <Select
                label="Category"
                value={config.category}
                onChange={(e) => setConfig((p) => ({ ...p, category: e.target.value }))}
              >
                {meta.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>

              <Select
                label="Experience level"
                value={config.experienceLevel}
                onChange={(e) => setConfig((p) => ({ ...p, experienceLevel: e.target.value }))}
              >
                {meta.experienceLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>

              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Difficulty"
                  value={config.difficulty}
                  onChange={(e) => setConfig((p) => ({ ...p, difficulty: e.target.value }))}
                >
                  {meta.difficulties.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>

                <Select
                  label="Questions"
                  value={config.totalQuestions}
                  onChange={(e) => setConfig((p) => ({ ...p, totalQuestions: Number(e.target.value) }))}
                >
                  {[3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} questions
                    </option>
                  ))}
                </Select>
              </div>

              <Button type="submit" variant="brand" loading={starting} className="w-full">
                <Play className="w-3.5 h-3.5" />
                {starting ? 'Generating Question 1...' : 'Start Mock Interview'}
              </Button>
            </form>
          </Card>

          <Card>
            <CardHeader title="Interview History" description={`${sessions.length} saved sessions`} />
            <div className="mt-4">
              {sessions.length === 0 ? (
                <p className="text-xs text-ink-muted">No sessions started yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {sessions.map((s) => (
                    <div
                      key={s._id}
                      onClick={() => selectSession(s._id)}
                      className={`py-2.5 px-2 -mx-2 rounded flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        activeSession?._id === s._id
                          ? 'bg-surface-tertiary'
                          : 'hover:bg-surface-secondary'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink truncate">
                          {s.category} · {s.difficulty}
                        </p>
                        <p className="text-[11px] text-ink-muted truncate">
                          {s.jobRole} · {new Date(s.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {s.status === 'completed' ? (
                          <Badge variant="green">{s.overallScore}%</Badge>
                        ) : (
                          <Badge variant="amber">Active</Badge>
                        )}
                        <button
                          type="button"
                          aria-label="Delete session"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(s);
                          }}
                          className="p-1 text-ink-muted hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Panel: Active Session or Final Summary */}
        <div className="lg:col-span-8 space-y-4">
          {!activeSession ? (
            <EmptyState
              icon={MessageSquareCode}
              title="No interview session active"
              description="Configure your role, category, and difficulty on the left to start a new multi-turn AI interview, or choose a past session to review."
            />
          ) : (
            <>
              {/* Session Header */}
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-ink">
                        {activeSession.category} Interview
                      </h2>
                      <Badge variant={activeSession.status === 'completed' ? 'green' : 'blue'}>
                        {activeSession.status === 'completed' ? 'Completed' : 'In Progress'}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      {activeSession.jobRole} · {activeSession.experienceLevel} ·{' '}
                      {activeSession.difficulty}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-ink-muted font-mono">
                      Question {Math.min(activeSession.currentQuestionIndex, activeSession.totalQuestions)} of{' '}
                      {activeSession.totalQuestions}
                    </p>
                    {activeSession.status === 'completed' && (
                      <p className="text-lg font-semibold font-mono text-ink">
                        Final Score: {activeSession.overallScore}%
                      </p>
                    )}
                  </div>
                </div>
              </Card>

              {/* Final Report when completed */}
              {activeSession.status === 'completed' && activeSession.summary && (
                <Card className="bg-surface-secondary/40">
                  <CardHeader
                    title="Final Performance Summary"
                    description="Aggregated across all evaluated responses"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    {[
                      { label: 'Technical Accuracy', val: activeSession.summary.breakdown?.technicalAccuracy },
                      { label: 'Explanation Quality', val: activeSession.summary.breakdown?.explanationQuality },
                      { label: 'Communication', val: activeSession.summary.breakdown?.communicationClarity },
                      { label: 'Completeness', val: activeSession.summary.breakdown?.completeness },
                    ].map((metric) => (
                      <div key={metric.label} className="p-3 rounded border border-border bg-surface">
                        <p className="text-[11px] text-ink-muted">{metric.label}</p>
                        <p className="text-base font-semibold font-mono text-ink mt-1">
                          {metric.val ?? 0}%
                        </p>
                        <ProgressBar value={metric.val ?? 0} className="mt-2" />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 p-3.5 rounded border border-border bg-surface text-xs space-y-3">
                    <div>
                      <p className="font-semibold text-ink">Overall Recommendation</p>
                      <p className="text-ink-secondary mt-1 leading-relaxed">
                        {activeSession.summary.recommendation}
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                      <div>
                        <p className="font-semibold text-ink mb-1">Key Strengths</p>
                        <ul className="space-y-1 text-ink-secondary">
                          {activeSession.summary.strengths?.map((s, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-ink mb-1">Areas to Improve</p>
                        <ul className="space-y-1 text-ink-secondary">
                          {activeSession.summary.improvements?.map((imp, idx) => (
                            <li key={idx}>• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Evaluated Q&A History */}
              {answers
                .filter((a) => Boolean(a.evaluation))
                .map((item) => (
                  <Card key={item.questionNumber} className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-mono text-ink-muted">
                          QUESTION {item.questionNumber}
                        </span>
                        <h3 className="text-sm font-semibold text-ink mt-0.5">
                          {item.questionText}
                        </h3>
                      </div>
                      <Badge variant={item.evaluation.overallScore >= 70 ? 'green' : 'amber'}>
                        {item.evaluation.overallScore}%
                      </Badge>
                    </div>

                    <div className="p-3 rounded border border-border bg-surface-secondary/50 text-xs">
                      <p className="text-[11px] font-mono text-ink-muted mb-1">YOUR ANSWER</p>
                      <p className="text-ink whitespace-pre-wrap leading-relaxed">
                        {item.answerText}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded border border-border">
                        Accuracy: {item.evaluation.technicalAccuracy}/10
                      </div>
                      <div className="p-2 rounded border border-border">
                        Explanation: {item.evaluation.explanationQuality}/10
                      </div>
                      <div className="p-2 rounded border border-border">
                        Clarity: {item.evaluation.communicationClarity}/10
                      </div>
                      <div className="p-2 rounded border border-border">
                        Completeness: {item.evaluation.completeness}/10
                      </div>
                    </div>

                    <div className="text-xs space-y-2 pt-1">
                      <p className="text-ink-secondary leading-relaxed">
                        <strong className="text-ink">Feedback: </strong>
                        {item.evaluation.feedback}
                      </p>
                      {item.evaluation.idealAnswerOutline && (
                        <p className="text-ink-muted leading-relaxed">
                          <strong className="text-ink-secondary">Expected outline: </strong>
                          {item.evaluation.idealAnswerOutline}
                        </p>
                      )}
                    </div>
                  </Card>
                ))}

              {/* Active Unanswered Question */}
              {activeSession.status === 'in_progress' && currentQuestion && (
                <Card className="border-border-strong">
                  <div className="space-y-4">
                    <div className="rounded-lg bg-surface-secondary text-ink p-4 border border-accent-border">
                      <span className="inline-block px-2 py-0.5 rounded bg-accent-subtle text-accent border border-accent-border text-[11px] font-mono font-semibold">
                        QUESTION {currentQuestion.questionNumber} OF {activeSession.totalQuestions}
                      </span>
                      <h3 className="text-base font-semibold text-ink mt-2 leading-snug">
                        {currentQuestion.questionText}
                      </h3>
                    </div>

                    <form onSubmit={handleSubmitAnswer} className="space-y-3">
                      <Textarea
                        label="Your response"
                        rows={6}
                        required
                        placeholder="Structure your answer clearly: cover core definitions, time/space complexity or trade-offs, and concrete examples..."
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-ink-muted">
                          AI will evaluate accuracy, clarity, explanation quality &amp; completeness.
                        </span>
                        <Button type="submit" variant="brand" loading={submittingAnswer}>
                          <Send className="w-3.5 h-3.5" />
                          {submittingAnswer ? 'Evaluating...' : 'Submit Answer'}
                        </Button>
                      </div>
                    </form>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteSession}
        loading={deleting}
        title="Delete interview session?"
        description={`This will permanently delete the ${deleteTarget?.category || ''} interview session and all saved answers.`}
        confirmLabel="Delete Session"
      />
    </div>
  );
}
