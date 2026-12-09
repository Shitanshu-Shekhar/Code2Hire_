import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  History,
  Mic,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { resumeService } from '../services/resumeService';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';

function buildReportMarkdown(analysis) {
  const lines = [
    `# Code2Hire Resume Analysis Report`,
    `- **Target Role:** ${analysis.targetRole}`,
    `- **File:** ${analysis.fileName}`,
    `- **Analyzed:** ${new Date(analysis.createdAt).toLocaleString()}`,
    `- **AI Compatibility Estimate:** ${analysis.compatibilityScore} / 100`,
    `- **Note:** ${analysis.scoreDisclaimer}`,
    '',
    '## Skills Detected',
    ...(analysis.skillsDetected?.length ? analysis.skillsDetected.map((s) => `- ${s}`) : ['- None listed']),
    '',
    '## Missing Relevant Skills',
    ...(analysis.missingSkills?.length ? analysis.missingSkills.map((s) => `- ${s}`) : ['- None flagged']),
    '',
    '## Project Feedback',
    ...(analysis.projectFeedback?.length ? analysis.projectFeedback.map((s) => `- ${s}`) : ['- None']),
    '',
    '## Experience Feedback',
    ...(analysis.experienceFeedback?.length ? analysis.experienceFeedback.map((s) => `- ${s}`) : ['- None']),
    '',
    '## Education Feedback',
    ...(analysis.educationFeedback?.length ? analysis.educationFeedback.map((s) => `- ${s}`) : ['- None']),
    '',
    '## Weak Bullet Point Improvements',
    ...(analysis.weakBulletPoints?.length
      ? analysis.weakBulletPoints.flatMap((bp) => [
          `- **Original:** ${bp.original}`,
          `  - **Reason:** ${bp.reason}`,
          `  - **Suggested:** ${bp.suggestion}`,
        ])
      : ['- None']),
    '',
    '## Actionable Recommendations',
    ...(analysis.recommendations?.length ? analysis.recommendations.map((s) => `- ${s}`) : ['- None']),
    '',
    '## Target Role Alignment',
    ...(analysis.targetJobImprovements?.length ? analysis.targetJobImprovements.map((s) => `- ${s}`) : ['- None']),
  ];
  return lines.join('\n');
}

export function ResumeAnalyzerPage() {
  const { notify } = useToast();
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [jobDescription, setJobDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questionTab, setQuestionTab] = useState('projectBased');
  const [error, setError] = useState('');

  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoadingHistory(true);
      try {
        const res = await resumeService.listAnalyses();
        setAnalyses(res.data.analyses);
        if (res.data.analyses.length > 0) {
          setSelected(res.data.analyses[0]);
        }
      } catch {
        // ignore initial load error
      } finally {
        setLoadingHistory(false);
      }
    })();
  }, []);

  const validateAndPickFile = (picked) => {
    setError('');
    if (!picked) {
      setFile(null);
      return;
    }
    if (picked.type !== 'application/pdf' && !picked.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files (.pdf) are supported.');
      setFile(null);
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('Resume file must be smaller than 5 MB.');
      setFile(null);
      return;
    }
    setFile(picked);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) validateAndPickFile(dropped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select or drop a PDF resume file.');
      return;
    }
    if (!targetRole.trim()) {
      setError('Please enter a target job title.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('targetRole', targetRole.trim());
    if (jobDescription.trim()) {
      formData.append('jobDescription', jobDescription.trim());
    }

    setSubmitting(true);
    setUploadProgress(0);
    try {
      const res = await resumeService.analyzeResume(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.min(100, Math.round((evt.loaded / evt.total) * 100)));
        }
      });
      const created = res.data.analysis;
      setAnalyses((prev) => [created, ...prev]);
      setSelected(created);
      setFile(null);
      notify('Resume analysis completed and saved.');
    } catch (err) {
      setError(err.message || 'Failed to analyze resume.');
      notify(err.message || 'Resume analysis failed.', 'error');
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resumeService.deleteAnalysis(deleteTarget._id);
      setAnalyses((prev) => {
        const remaining = prev.filter((a) => a._id !== deleteTarget._id);
        if (selected?._id === deleteTarget._id) {
          setSelected(remaining[0] || null);
        }
        return remaining;
      });
      notify('Resume report deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message || 'Could not delete report.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadReport = () => {
    if (!selected) return;
    const md = buildReportMarkdown(selected);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code2hire-resume-report-${selected.targetRole.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Analysis report downloaded.');
  };

  const handleGenerateResumeQuestions = async () => {
    if (!selected) return;
    setGeneratingQuestions(true);
    try {
      const res = await resumeService.generateQuestions(selected._id);
      const updated = res.data.analysis;
      setSelected(updated);
      setAnalyses((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      notify('Personalized resume interview questions generated.');
    } catch (err) {
      notify(err.message || 'Could not generate resume questions.', 'error');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">AI Resume Analyzer</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Drag and drop your PDF resume for backend text extraction and structured Gemini AI compatibility review.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Upload Form + Saved History */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader
              title="Analyze New Resume"
              description="PDF up to 5 MB · Extracted securely on the backend"
            />
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">Resume PDF</label>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center p-5 border border-dashed rounded-md cursor-pointer transition-colors text-center ${
                    dragging
                      ? 'border-indigo-500 bg-indigo-500/5'
                      : 'border-border-strong bg-surface-secondary/50 hover:bg-surface-secondary'
                  }`}
                >
                  <Upload className="w-5 h-5 text-ink-muted mb-2" />
                  <span className="text-xs font-medium text-ink">
                    {file ? file.name : 'Drag & drop PDF here, or click to browse'}
                  </span>
                  <span className="text-[11px] text-ink-muted mt-0.5">
                    {file
                      ? `${(file.size / 1024).toFixed(1)} KB ready`
                      : 'Text-selectable PDF · Max 5 MB'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => validateAndPickFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>

              {submitting && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                    <span>
                      {uploadProgress < 100
                        ? `Uploading PDF (${uploadProgress}%)...`
                        : 'Extracting text & analyzing with Gemini AI...'}
                    </span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <ProgressBar value={uploadProgress} barClassName="bg-indigo-500" />
                </div>
              )}

              <Input
                label="Target job title"
                required
                placeholder="e.g. Software Engineer, MERN Stack Developer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              />

              <Textarea
                label="Job description (optional)"
                rows={4}
                placeholder="Paste the target job description to detect specific missing skills and tailored improvements..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />

              <Button type="submit" variant="brand" loading={submitting} className="w-full">
                <FileSearch className="w-4 h-4" />
                {submitting ? 'Analyzing Resume...' : 'Run AI Resume Analysis'}
              </Button>
            </form>
          </Card>

          <Card>
            <CardHeader title="Saved Reports" description={`${analyses.length} saved analyses`} />
            <div className="mt-4">
              {loadingHistory ? (
                <p className="text-xs text-ink-muted font-mono">Loading saved reports...</p>
              ) : analyses.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  No saved resume reports yet. Upload your resume to generate your first analysis.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {analyses.map((item) => {
                    const isActive = selected?._id === item._id;
                    return (
                      <div
                        key={item._id}
                        className={`py-2.5 flex items-center justify-between gap-2 rounded px-2 -mx-2 cursor-pointer transition-colors ${
                          isActive ? 'bg-surface-tertiary' : 'hover:bg-surface-secondary'
                        }`}
                        onClick={() => setSelected(item)}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-ink truncate">{item.targetRole}</p>
                          <p className="text-[11px] text-ink-muted truncate">
                            {item.fileName} · {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant={
                              item.compatibilityScore >= 75
                                ? 'green'
                                : item.compatibilityScore >= 50
                                  ? 'amber'
                                  : 'red'
                            }
                          >
                            {item.compatibilityScore}%
                          </Badge>
                          <button
                            type="button"
                            aria-label="Delete report"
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
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Detailed Report */}
        <div className="lg:col-span-7">
          {!selected ? (
            <EmptyState
              icon={History}
              title="No report selected"
              description="Upload a PDF resume on the left or pick a previously saved report to inspect detailed feedback."
            />
          ) : (
            <div className="space-y-4">
              {/* Score Header with Radial Gauge */}
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 shrink-0">
                      <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r="26"
                          fill="none"
                          stroke="var(--surface-tertiary)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r="26"
                          fill="none"
                          stroke={
                            selected.compatibilityScore >= 75
                              ? '#10b981'
                              : selected.compatibilityScore >= 50
                                ? '#2563eb'
                                : '#ef4444'
                          }
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${(selected.compatibilityScore / 100) * 163.36} 163.36`}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold font-mono text-ink">
                        {selected.compatibilityScore}%
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-ink">{selected.targetRole}</h2>
                        <Badge variant="neutral">{selected.fileName}</Badge>
                      </div>
                      <p className="text-xs text-ink-muted mt-1">
                        AI Compatibility Estimate · {new Date(selected.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleDownloadReport}
                    title="Download report as Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Report
                  </Button>
                </div>

                <ProgressBar value={selected.compatibilityScore} className="mt-4" />

                <div className="mt-4 p-3 rounded-md border border-border bg-surface-secondary/70 flex items-start gap-2 text-xs text-ink-secondary">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <p>
                    <strong className="text-ink">Disclaimer:</strong>{' '}
                    {selected.scoreDisclaimer ||
                      'This is an AI-generated resume compatibility estimate, not an official employer ATS score.'}
                  </p>
                </div>
              </Card>

              {/* Resume-to-Interview AI Section */}
              <Card className="border-[#2563EB]/30 bg-gradient-to-br from-[#F6F8FF] to-white dark:from-[#161D38] dark:to-surface">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <Badge variant="blue">Resume-to-Interview AI</Badge>
                    <h3 className="text-sm font-semibold text-ink mt-2">
                      Personalized Interview Questions from Your Resume
                    </h3>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Tailored directly to your extracted projects, technologies, and key topics.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={generatingQuestions}
                      onClick={handleGenerateResumeQuestions}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </Button>
                    <Button
                      size="sm"
                      variant="brand"
                      onClick={() => navigate(`/voice-interview?resumeId=${selected._id}`)}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      Start Voice Interview
                    </Button>
                  </div>
                </div>

                {/* Key Topics & Projects Extracted */}
                {(selected.keyTopics?.length > 0 || selected.projects?.length > 0) && (
                  <div className="mt-4 pt-4 border-t border-border space-y-3 text-xs">
                    {selected.keyTopics?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-mono text-ink-muted mr-1">KEY TOPICS:</span>
                        {selected.keyTopics.map((topic) => (
                          <Badge key={topic} variant="neutral">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {selected.projects?.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {selected.projects.slice(0, 4).map((proj, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border border-border bg-surface"
                          >
                            <p className="font-semibold text-ink">{proj.name}</p>
                            {proj.techStack?.length > 0 && (
                              <p className="text-[11px] font-mono text-[#2563EB] dark:text-blue-400 mt-0.5">
                                {proj.techStack.join(' · ')}
                              </p>
                            )}
                            {proj.summary && (
                              <p className="text-ink-secondary mt-1 line-clamp-2">{proj.summary}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Categorized Question Tabs */}
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'projectBased', label: 'Project-based' },
                      { id: 'technical', label: 'Technical' },
                      { id: 'programming', label: 'Programming' },
                      { id: 'hr', label: 'HR' },
                    ].map((tab) => {
                      const count = selected.generatedQuestions?.[tab.id]?.length || 0;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setQuestionTab(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            questionTab === tab.id
                              ? 'bg-[#2563EB] text-white border-transparent'
                              : 'bg-surface text-ink-secondary border-border hover:text-ink'
                          }`}
                        >
                          {tab.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    {(selected.generatedQuestions?.[questionTab] || []).length > 0 ? (
                      selected.generatedQuestions[questionTab].map((qItem, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg border border-border bg-surface text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-ink">{qItem.question}</span>
                            {qItem.focusTopic && (
                              <Badge variant="neutral" className="shrink-0">
                                {qItem.focusTopic}
                              </Badge>
                            )}
                          </div>
                          {qItem.reason && (
                            <p className="text-[11px] text-ink-muted">{qItem.reason}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-lg border border-dashed border-border text-xs text-ink-muted flex items-center justify-between">
                        <span>No questions generated for this category yet.</span>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={generatingQuestions}
                          onClick={handleGenerateResumeQuestions}
                        >
                          Generate Questions
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* Skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader title="Skills Detected" description="Extracted from your resume" />
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {selected.skillsDetected?.length > 0 ? (
                      selected.skillsDetected.map((skill) => (
                        <Badge key={skill} variant="green">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-xs text-ink-muted">None listed</p>
                    )}
                  </div>
                </Card>

                <Card>
                  <CardHeader
                    title="Missing Relevant Skills &amp; Keywords"
                    description="Recommended for the target role"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {selected.missingSkills?.length > 0 ? (
                      selected.missingSkills.map((skill) => (
                        <Badge key={skill} variant="amber">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-xs text-ink-muted">No major skill gaps flagged.</p>
                    )}
                  </div>
                </Card>
              </div>

              {/* Section Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: 'Project Feedback', items: selected.projectFeedback },
                  { title: 'Experience Feedback', items: selected.experienceFeedback },
                  { title: 'Education Feedback', items: selected.educationFeedback },
                ].map((section) => (
                  <Card key={section.title}>
                    <h3 className="text-xs font-semibold text-ink">{section.title}</h3>
                    <ul className="mt-2.5 space-y-2 text-xs text-ink-secondary">
                      {section.items?.length > 0 ? (
                        section.items.map((point, idx) => (
                          <li key={idx} className="leading-relaxed">
                            • {point}
                          </li>
                        ))
                      ) : (
                        <li className="text-ink-muted">No specific issues noted.</li>
                      )}
                    </ul>
                  </Card>
                ))}
              </div>

              {/* Weak Bullet Points */}
              {selected.weakBulletPoints?.length > 0 && (
                <Card>
                  <CardHeader
                    title="Bullet Point Improvements"
                    description="Rewritten suggestions with stronger technical specificity"
                  />
                  <div className="mt-4 space-y-3">
                    {selected.weakBulletPoints.map((bp, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-md border border-border bg-surface-secondary/40 space-y-2 text-xs"
                      >
                        <div>
                          <span className="font-mono text-[11px] text-red-600 dark:text-red-400">
                            ORIGINAL
                          </span>
                          <p className="text-ink-secondary mt-0.5">{bp.original}</p>
                        </div>
                        <p className="text-ink-muted">Why: {bp.reason}</p>
                        <div className="pt-1 border-t border-border">
                          <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                            SUGGESTED
                          </span>
                          <p className="text-ink font-medium mt-0.5">{bp.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Actionable Recommendations & Target Job Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader title="Actionable Recommendations" />
                  <ul className="mt-3 space-y-2 text-xs text-ink-secondary">
                    {selected.recommendations?.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card>
                  <CardHeader title="Target Role Alignment" />
                  <ul className="mt-3 space-y-2 text-xs text-ink-secondary">
                    {selected.targetJobImprovements?.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete resume analysis?"
        description={`This will permanently remove the saved report for "${deleteTarget?.targetRole || ''}".`}
        confirmLabel="Delete Report"
      />
    </div>
  );
}
