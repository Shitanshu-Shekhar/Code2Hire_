import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  History,
  Trash2,
  Upload,
} from 'lucide-react';
import { resumeService } from '../services/resumeService';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';

export function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [jobDescription, setJobDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await resumeService.listAnalyses();
      setAnalyses(res.data.analyses);
      if (res.data.analyses.length > 0 && !selected) {
        setSelected(res.data.analyses[0]);
      }
    } catch {
      // ignore initial history load error
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleFileChange = (e) => {
    setError('');
    const picked = e.target.files?.[0];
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a PDF resume file.');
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
    try {
      const res = await resumeService.analyzeResume(formData);
      const created = res.data.analysis;
      setAnalyses((prev) => [created, ...prev]);
      setSelected(created);
      setFile(null);
    } catch (err) {
      setError(err.message || 'Failed to analyze resume.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await resumeService.deleteAnalysis(id);
      setAnalyses((prev) => {
        const remaining = prev.filter((a) => a._id !== id);
        if (selected?._id === id) {
          setSelected(remaining[0] || null);
        }
        return remaining;
      });
    } catch (err) {
      setError(err.message || 'Could not delete report.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">AI Resume Analyzer</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Upload your PDF resume for backend text extraction and structured Gemini AI compatibility review.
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
                <label className="block text-xs font-medium text-ink mb-1.5">
                  Resume PDF
                </label>
                <label className="flex flex-col items-center justify-center p-5 border border-dashed border-border-strong rounded-md bg-surface-secondary/50 hover:bg-surface-secondary cursor-pointer transition-colors text-center">
                  <Upload className="w-5 h-5 text-ink-muted mb-2" />
                  <span className="text-xs font-medium text-ink">
                    {file ? file.name : 'Click to choose PDF resume'}
                  </span>
                  <span className="text-[11px] text-ink-muted mt-0.5">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Text-selectable PDF · Max 5 MB'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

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

              <Button type="submit" loading={submitting} className="w-full">
                <FileSearch className="w-4 h-4" />
                {submitting ? 'Extracting & Analyzing...' : 'Run AI Resume Analysis'}
              </Button>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Saved Reports"
              description={`${analyses.length} saved analyses`}
            />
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
                              handleDelete(item._id);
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
              {/* Score Header */}
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-ink">{selected.targetRole}</h2>
                      <Badge variant="neutral">{selected.fileName}</Badge>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      Analyzed on {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-ink-muted uppercase tracking-wider">
                      AI Compatibility Estimate
                    </p>
                    <p className="text-2xl font-semibold font-mono text-ink">
                      {selected.compatibilityScore} / 100
                    </p>
                  </div>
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
                    title="Missing Relevant Skills"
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
    </div>
  );
}
