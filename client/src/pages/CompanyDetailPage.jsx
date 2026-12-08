import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckSquare,
  ExternalLink,
  Info,
  Square,
} from 'lucide-react';
import { companyService } from '../services/companyService';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Textarea';
import { ProgressBar } from '../components/ui/ProgressBar';

export function CompanyDetailPage() {
  const { slug } = useParams();
  const [company, setCompany] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await companyService.getCompany(slug);
        if (active) {
          setCompany(res.data.company);
          setNotes(res.data.company.notes || '');
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load company details.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const toggleChecklistItem = async (itemId) => {
    if (!company) return;
    const current = new Set(company.completedChecklistIds || []);
    if (current.has(itemId)) {
      current.delete(itemId);
    } else {
      current.add(itemId);
    }
    const nextIds = Array.from(current);

    // Optimistic update
    setCompany((prev) => ({
      ...prev,
      completedChecklistIds: nextIds,
      completedCount: nextIds.length,
      progressPercent:
        prev.totalChecklistCount > 0
          ? Math.round((nextIds.length / prev.totalChecklistCount) * 100)
          : 0,
    }));

    try {
      await companyService.updateProgress(slug, { completedChecklistIds: nextIds });
    } catch (err) {
      setError(err.message || 'Failed to save checklist progress.');
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    try {
      await companyService.updateProgress(slug, { notes });
      setSavedNotice('Notes saved.');
      setTimeout(() => setSavedNotice(''), 2500);
    } catch (err) {
      setError(err.message || 'Failed to save notes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-xs font-mono text-ink-muted py-12 text-center">Loading guide...</div>;
  }

  if (error || !company) {
    return (
      <Card>
        <p className="text-sm text-red-600 dark:text-red-400">{error || 'Company not found.'}</p>
        <Link to="/companies" className="text-xs font-medium text-ink underline mt-3 inline-block">
          Back to Companies
        </Link>
      </Card>
    );
  }

  const completedSet = new Set(company.completedChecklistIds || []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/companies"
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to companies
          </Link>
          <h1 className="text-xl font-semibold tracking-tight text-ink">{company.name}</h1>
          <p className="text-xs text-ink-secondary mt-0.5">{company.roleFocus}</p>
        </div>

        {company.officialCareersUrl && (
          <a href={company.officialCareersUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm">
              Official Careers
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        )}
      </div>

      {/* Overview & Source Transparency */}
      <Card>
        <p className="text-sm text-ink-secondary leading-relaxed">{company.overview}</p>
        <div className="mt-4 p-3 rounded-md border border-border bg-surface-secondary/60 flex items-start gap-2.5 text-xs text-ink-secondary">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-ink-muted" />
          <p>{company.verificationNote}</p>
        </div>
      </Card>

      {/* Checklist + Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Preparation Checklist"
            description={`${company.completedCount} of ${company.totalChecklistCount} completed (${company.progressPercent}%)`}
          />
          <ProgressBar value={company.progressPercent} className="mt-3" />

          <div className="mt-4 divide-y divide-border">
            {company.checklistItems.map((item) => {
              const checked = completedSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  className="w-full py-3 flex items-start justify-between gap-3 text-left hover:bg-surface-secondary/40 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" />
                    )}
                    <span
                      className={`text-xs ${
                        checked ? 'text-ink-muted line-through' : 'text-ink font-medium'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <Badge variant="neutral" className="shrink-0">
                    {item.category}
                  </Badge>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-4">
          <CardHeader title="Interview Focus Topics" description="Key domains reported for this track" />
          <div className="flex flex-wrap gap-1.5">
            {company.interviewTopics.map((topic) => (
              <Badge key={topic} variant="neutral">
                {topic}
              </Badge>
            ))}
          </div>

          <div className="pt-4 border-t border-border">
            <form onSubmit={handleSaveNotes} className="space-y-3">
              <Textarea
                label="Personal Preparation Notes"
                rows={5}
                placeholder={`Notes for ${company.name} interview rounds, target dates, or recruiter contacts...`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-600 dark:text-emerald-400">{savedNotice}</span>
                <Button type="submit" size="sm" loading={saving}>
                  Save notes
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>

      {/* Technical Concepts + DSA Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Technical Concepts"
            description="Source-labeled conceptual areas"
          />
          <div className="mt-4 space-y-3">
            {company.technicalConcepts.map((concept) => (
              <div
                key={concept.title}
                className="p-3.5 rounded-md border border-border bg-surface-secondary/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-semibold text-ink">{concept.title}</h4>
                  <Badge variant={concept.sourceType === 'verified' ? 'blue' : 'neutral'}>
                    {concept.sourceType === 'verified' ? 'Verified Info' : 'Community Report'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Recommended DSA Questions"
            description="Practice problems reported for this company"
          />
          <div className="mt-4 divide-y divide-border">
            {company.dsaQuestions.map((q) => (
              <div key={q.title} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <a
                    href={q.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-ink hover:underline inline-flex items-center gap-1"
                  >
                    {q.title}
                    <ExternalLink className="w-3 h-3 text-ink-muted" />
                  </a>
                  <p className="text-[11px] text-ink-muted mt-0.5">{q.topic}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <DifficultyBadge difficulty={q.difficulty} />
                  <Badge variant={q.sourceType === 'verified' ? 'blue' : 'neutral'}>
                    {q.sourceType === 'verified' ? 'Verified' : 'Community'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
