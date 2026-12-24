import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Building2, Info } from 'lucide-react';
import { companyService } from '../services/companyService';
import { bookmarkService } from '../services/bookmarkService';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

export function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await companyService.listCompanies();
        if (active) setCompanies(res.data.companies);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load companies.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleBookmark = async (e, company) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await bookmarkService.toggleBookmark({
        itemType: 'company',
        itemId: company._id,
      });
      setCompanies((prev) =>
        prev.map((c) =>
          c._id === company._id ? { ...c, isBookmarked: res.data.bookmarked } : c
        )
      );
    } catch {
      // ignore transient bookmark error
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Company-Wise Preparation</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Structured interview topics, checklists, and curated questions for 8 target campus recruiters.
        </p>
      </div>

      <div className="p-3.5 rounded-lg border border-border bg-surface-secondary/60 flex items-start gap-2.5 text-xs text-ink-secondary">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-ink-muted" />
        <p>
          Each company guide clearly tags <strong className="text-ink">Verified</strong> public role
          information separately from <strong className="text-ink">Community</strong>-contributed
          interview topics and question reports.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded border border-error-border bg-error-subtle text-xs text-error-ink">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 border border-border rounded-lg bg-surface-secondary animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((company) => (
            <Link key={company._id} to={`/companies/${company.slug}`} className="group block">
              <Card className="h-full flex flex-col justify-between hover:border-accent-border dark:hover:border-border-strong dark:hover:bg-surface-elevated transition-all duration-200">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-ink group-hover:underline">
                          {company.name}
                        </h2>
                        <p className="text-[11px] text-ink-muted">{company.roleFocus}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleBookmark(e, company)}
                      aria-label={`Bookmark ${company.name}`}
                      className={`p-1.5 rounded border transition-colors ${
                        company.isBookmarked
                          ? 'border-warning-border bg-warning-subtle text-warning-ink'
                          : 'border-transparent text-ink-muted hover:text-ink hover:bg-surface-hover'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-ink-secondary mt-3 line-clamp-2 leading-relaxed">
                    {company.overview}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {company.interviewTopics.slice(0, 3).map((topic) => (
                      <Badge key={topic} variant="neutral">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Checklist completion</span>
                    <span className="font-mono text-ink font-medium">
                      {company.completedCount} / {company.totalChecklistCount} ({company.progressPercent}%)
                    </span>
                  </div>
                  <ProgressBar value={company.progressPercent} />
                  <div className="flex items-center justify-end text-xs font-medium text-ink pt-1">
                    <span className="inline-flex items-center gap-1">
                      Open preparation guide
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
