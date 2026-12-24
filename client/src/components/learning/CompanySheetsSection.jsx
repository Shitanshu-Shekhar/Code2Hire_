import { Bookmark, Building2, ExternalLink, Search } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge, DifficultyBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { ProgressBar } from '../ui/ProgressBar';
import { EmptyState } from '../ui/EmptyState';
import { CourseResourceCard } from './CourseResourceCard';

const STATUS_BUTTONS = [
  { id: 'solved', label: 'Solved', activeCls: 'bg-success text-white dark:text-[#101112] border-transparent font-semibold' },
  { id: 'revision', label: 'Revision', activeCls: 'bg-warning text-white dark:text-[#101112] border-transparent font-semibold' },
  { id: 'unsolved', label: 'Unsolved', activeCls: 'bg-surface-tertiary text-ink border-border-strong font-medium' },
];

export function CompanySheetsSection({
  externalRepositories = [],
  companiesSummary = [],
  sheetQuestions = [],
  filtersMeta = { topics: [], difficulties: [] },
  filters,
  onFilterChange,
  onResetFilters,
  onQuestionStatusChange,
  onToggleQuestionBookmark,
  onUpdateRepoProgress,
  onToggleRepoBookmark,
  busyKey = '',
}) {
  const companySearchLower = (filters.companySearch || '').trim().toLowerCase();
  const visibleCompanies = companiesSummary.filter(
    (c) => !companySearchLower || c.name.toLowerCase().includes(companySearchLower)
  );

  return (
    <div className="space-y-6">
      {/* External Curated Company Repositories */}
      <div>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-ink">External Company-wise DSA Repositories &amp; Sheets</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Direct attributed links to community-maintained company-wise DSA problem collections (open in new tab).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {externalRepositories.map((repo) => (
            <CourseResourceCard
              key={repo.id}
              resource={repo}
              onUpdateProgress={onUpdateRepoProgress}
              onToggleBookmark={onToggleRepoBookmark}
              busyId={busyKey}
            />
          ))}
        </div>
      </div>

      {/* Searchable Company Selector */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardHeader
            title="Select Hiring Company"
            description="Track solved, revision, and unsolved problem counts per company in MongoDB"
          />
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.companySearch || ''}
              onChange={(e) => onFilterChange('companySearch', e.target.value)}
              placeholder="Search company (e.g. Wissen, Google)..."
              className="w-full h-8 pl-8 pr-3 text-xs bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onFilterChange('company', '')}
            className={`text-left p-3.5 rounded-lg border transition-colors ${
              filters.company === ''
                ? 'border-accent bg-accent-subtle/60'
                : 'border-border bg-surface-secondary/50 hover:border-accent-border'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-accent" />
                All Companies
              </span>
              <Badge variant={filters.company === '' ? 'blue' : 'neutral'}>
                {companiesSummary.length}
              </Badge>
            </div>
            <p className="text-[11px] text-ink-muted mt-1.5">View full company problem catalog</p>
          </button>

          {visibleCompanies.map((c) => {
            const isSelected = filters.company === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => onFilterChange('company', isSelected ? '' : c.name)}
                className={`text-left p-3.5 rounded-lg border transition-colors space-y-2 ${
                  isSelected
                    ? 'border-accent bg-accent-subtle/60'
                    : 'border-border bg-surface hover:border-accent-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink truncate">{c.name}</span>
                  <span className="font-mono text-[11px] text-ink-muted shrink-0">
                    {c.solved}/{c.total}
                  </span>
                </div>
                <ProgressBar value={c.progressPercent} />
                <div className="flex items-center justify-between text-[10px] text-ink-muted">
                  <span>{c.progressPercent}% solved</span>
                  {c.revision > 0 && (
                    <span className="text-warning-ink">
                      {c.revision} revision
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Problem Sheet Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="hub-sheet-search" className="block text-xs font-medium text-ink mb-1.5">
              Search sheet problems
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="hub-sheet-search"
                type="text"
                value={filters.search}
                onChange={(e) => onFilterChange('search', e.target.value)}
                placeholder="Search title, topic, or company..."
                className="w-full h-9 pl-8 pr-3 text-sm bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors"
              />
            </div>
          </div>

          <Select
            label="Topic"
            value={filters.topic}
            onChange={(e) => onFilterChange('topic', e.target.value)}
          >
            <option value="">All Topics</option>
            {(filtersMeta.topics || []).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>

          <Select
            label="Difficulty"
            value={filters.difficulty}
            onChange={(e) => onFilterChange('difficulty', e.target.value)}
          >
            <option value="">All Difficulties</option>
            {(filtersMeta.difficulties || []).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="solved">Solved</option>
            <option value="revision">Marked for Revision</option>
            <option value="unsolved">Unsolved</option>
          </Select>
        </div>

        {(filters.company || filters.topic || filters.difficulty || filters.status || filters.search) && (
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs">
            <span className="text-ink-muted">
              Showing {sheetQuestions.length} matching problem{sheetQuestions.length === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="text-accent font-medium hover:underline"
            >
              Reset sheet filters
            </button>
          </div>
        )}
      </Card>

      {/* Company Question Table */}
      <Card padding="p-0" className="overflow-hidden">
        {sheetQuestions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching problems in this view"
              description="Try clearing your search or selecting a different company, difficulty, or status filter."
              action={
                <Button size="sm" variant="secondary" onClick={onResetFilters}>
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                  <th className="py-2.5 px-4 font-medium">Problem &amp; Companies</th>
                  <th className="py-2.5 px-4 font-medium">Topic</th>
                  <th className="py-2.5 px-4 font-medium">Difficulty</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sheetQuestions.map((q) => {
                  const rowBusy = busyKey === q._id;
                  return (
                    <tr key={q._id} className="hover:bg-surface-secondary/50 transition-colors">
                      <td className="py-3 px-4">
                        <p
                          className={`font-medium ${
                            q.status === 'solved'
                              ? 'text-ink-secondary line-through decoration-border-strong'
                              : 'text-ink'
                          }`}
                        >
                          {q.title}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(q.companyTags || []).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => onFilterChange('company', tag)}
                              className={`px-1.5 py-0.5 rounded border text-[10px] transition-colors ${
                                filters.company === tag
                                  ? 'border-accent-border bg-accent-subtle text-accent font-medium'
                                  : 'border-border bg-surface-secondary text-ink-muted hover:text-ink'
                              }`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <Badge variant="neutral">{q.topic}</Badge>
                      </td>

                      <td className="py-3 px-4">
                        <DifficultyBadge difficulty={q.difficulty} />
                      </td>

                      <td className="py-3 px-4">
                        <div className="inline-flex rounded-md border border-border overflow-hidden">
                          {STATUS_BUTTONS.map((btn) => {
                            const isActive = q.status === btn.id;
                            return (
                              <button
                                key={btn.id}
                                type="button"
                                disabled={rowBusy}
                                onClick={() => onQuestionStatusChange(q._id, btn.id)}
                                className={`px-2 py-1 text-[11px] font-medium transition-colors border-r last:border-r-0 border-border ${
                                  isActive
                                    ? btn.activeCls
                                    : 'bg-surface text-ink-muted hover:text-ink hover:bg-surface-secondary'
                                }`}
                              >
                                {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => onToggleQuestionBookmark(q._id)}
                            aria-label={
                              q.isBookmarked
                                ? `Remove bookmark for ${q.title}`
                                : `Bookmark ${q.title}`
                            }
                            className={`p-1.5 rounded border transition-colors ${
                              q.isBookmarked
                                ? 'border-warning-border bg-warning-subtle text-warning-ink'
                                : 'border-border text-ink-muted hover:text-ink hover:bg-surface-hover'
                            }`}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${q.isBookmarked ? 'fill-current' : ''}`}
                            />
                          </button>

                          <a href={q.problemUrl} target="_blank" rel="noreferrer">
                            <Button size="sm" variant="brand">
                              Solve Problem
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
