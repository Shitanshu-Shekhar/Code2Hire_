import { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Search,
} from 'lucide-react';
import { questionService } from '../services/questionService';
import { bookmarkService } from '../services/bookmarkService';
import { Card } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';

export function DsaTrackerPage() {
  const [questions, setQuestions] = useState([]);
  const [summary, setSummary] = useState({ totalCatalog: 0, solvedCount: 0, pendingCount: 0 });
  const [filtersMeta, setFiltersMeta] = useState({ topics: [], difficulties: [] });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [activeQuestion, setActiveQuestion] = useState(null);
  const [noteForm, setNoteForm] = useState({ solutionUrl: '', notes: '', status: 'pending' });
  const [savingNotes, setSavingNotes] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await questionService.getQuestions({
        search: search || undefined,
        topic: topic || undefined,
        difficulty: difficulty || undefined,
        status: status || undefined,
        page,
        limit: 15,
      });
      setQuestions(res.data.questions);
      setSummary(res.data.summary);
      setFiltersMeta(res.data.filters);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load DSA questions.');
    } finally {
      setLoading(false);
    }
  }, [search, topic, difficulty, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchQuestions]);

  const handleToggleStatus = async (q) => {
    const nextStatus = q.status === 'solved' ? 'pending' : 'solved';
    setUpdatingId(q._id);
    try {
      const res = await questionService.updateProgress(q._id, { status: nextStatus });
      const updated = res.data.progress;
      setQuestions((prev) =>
        prev.map((item) =>
          item._id === q._id
            ? { ...item, status: updated.status, solvedAt: updated.solvedAt }
            : item
        )
      );
      setSummary((prev) => ({
        ...prev,
        solvedCount: nextStatus === 'solved' ? prev.solvedCount + 1 : Math.max(0, prev.solvedCount - 1),
        pendingCount:
          nextStatus === 'solved' ? Math.max(0, prev.pendingCount - 1) : prev.pendingCount + 1,
      }));
    } catch (err) {
      setError(err.message || 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleBookmark = async (q) => {
    try {
      const res = await bookmarkService.toggleBookmark({
        itemType: 'question',
        itemId: q._id,
      });
      setQuestions((prev) =>
        prev.map((item) =>
          item._id === q._id ? { ...item, isBookmarked: res.data.bookmarked } : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update bookmark.');
    }
  };

  const openNotesModal = (q) => {
    setActiveQuestion(q);
    setModalError('');
    setNoteForm({
      solutionUrl: q.solutionUrl || '',
      notes: q.notes || '',
      status: q.status || 'pending',
    });
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!activeQuestion) return;
    setSavingNotes(true);
    setModalError('');
    try {
      const res = await questionService.updateProgress(activeQuestion._id, noteForm);
      const updated = res.data.progress;
      setQuestions((prev) =>
        prev.map((item) =>
          item._id === activeQuestion._id
            ? {
                ...item,
                status: updated.status,
                solutionUrl: updated.solutionUrl,
                notes: updated.notes,
                solvedAt: updated.solvedAt,
              }
            : item
        )
      );
      setActiveQuestion(null);
      fetchQuestions();
    } catch (err) {
      setModalError(err.message || 'Could not save solution details.');
    } finally {
      setSavingNotes(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setTopic('');
    setDifficulty('');
    setStatus('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">DSA Tracker</h1>
          <p className="text-xs text-ink-secondary mt-1">
            Curated placement problems across 15 core data structures &amp; algorithms topics.
          </p>
        </div>

        <Card padding="px-4 py-3" className="min-w-[240px]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-ink-secondary">Catalog Progress</span>
            <span className="font-mono font-semibold text-ink">
              {summary.solvedCount} / {summary.totalCatalog} solved
            </span>
          </div>
          <ProgressBar value={summary.solvedCount} max={summary.totalCatalog} />
        </Card>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="dsa-search" className="block text-xs font-medium text-ink mb-1.5">
              Search questions or companies
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="dsa-search"
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. LRU Cache, Amazon, Arrays..."
                className="w-full h-9 pl-8 pr-3 text-sm bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted focus:outline-none focus:border-slate-500"
              />
            </div>
          </div>

          <Select
            label="Topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Topics (15)</option>
            {filtersMeta.topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>

          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Levels</option>
            {filtersMeta.difficulties.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending ({summary.pendingCount})</option>
            <option value="solved">Solved ({summary.solvedCount})</option>
          </Select>
        </div>

        {(search || topic || difficulty || status) && (
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs">
            <span className="text-ink-muted">Showing {pagination.total} matching questions</span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-ink font-medium hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </Card>

      {error && (
        <div className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Table */}
      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-ink-muted font-mono">
            Loading DSA problems...
          </div>
        ) : questions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching DSA questions"
              description="Try adjusting your search query, topic, or completion status filter."
              action={
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-secondary text-ink-muted">
                  <th className="py-2.5 px-4 font-medium w-12">Done</th>
                  <th className="py-2.5 px-4 font-medium">Question</th>
                  <th className="py-2.5 px-4 font-medium">Topic</th>
                  <th className="py-2.5 px-4 font-medium">Difficulty</th>
                  <th className="py-2.5 px-4 font-medium">Solved Date</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {questions.map((q) => {
                  const isSolved = q.status === 'solved';
                  return (
                    <tr key={q._id} className="hover:bg-surface-secondary/50 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          disabled={updatingId === q._id}
                          onClick={() => handleToggleStatus(q)}
                          aria-label={isSolved ? `Mark ${q.title} pending` : `Mark ${q.title} solved`}
                          className="text-ink-muted hover:text-ink transition-colors disabled:opacity-50"
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <a
                            href={q.problemUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`font-medium hover:underline inline-flex items-center gap-1.5 ${
                              isSolved ? 'text-ink-secondary line-through decoration-border-strong' : 'text-ink'
                            }`}
                          >
                            {q.title}
                            <ExternalLink className="w-3 h-3 text-ink-muted shrink-0" />
                          </a>
                        </div>
                        <p className="text-[11px] text-ink-muted mt-0.5 line-clamp-1">
                          {q.platform}
                          {q.companyTags?.length > 0 ? ` · ${q.companyTags.slice(0, 3).join(', ')}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="neutral">{q.topic}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <DifficultyBadge difficulty={q.difficulty} />
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-ink-muted">
                        {q.solvedAt ? new Date(q.solvedAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant={q.notes || q.solutionUrl ? 'subtle' : 'ghost'}
                            onClick={() => openNotesModal(q)}
                            title="Add notes & solution URL"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{q.notes || q.solutionUrl ? 'Notes' : 'Add Note'}</span>
                          </Button>
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(q)}
                            aria-label="Toggle bookmark"
                            className={`p-1.5 rounded border transition-colors ${
                              q.isBookmarked
                                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                : 'border-transparent text-ink-muted hover:text-ink hover:bg-surface-tertiary'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-border bg-surface-secondary/50 flex items-center justify-between text-xs">
            <span className="text-ink-muted font-mono">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Notes & Solution Modal */}
      <Modal
        open={Boolean(activeQuestion)}
        onClose={() => setActiveQuestion(null)}
        title={activeQuestion?.title || 'Question Notes'}
        description={`${activeQuestion?.topic || ''} · ${activeQuestion?.difficulty || ''}`}
      >
        <form onSubmit={handleSaveNotes} className="space-y-4">
          {modalError && (
            <div className="p-2.5 rounded border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {modalError}
            </div>
          )}

          <Select
            label="Completion status"
            value={noteForm.status}
            onChange={(e) => setNoteForm((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="pending">Pending</option>
            <option value="solved">Solved</option>
          </Select>

          <Input
            label="Solution URL (GitHub, LeetCode submission, etc.)"
            type="url"
            placeholder="https://github.com/username/dsa/blob/main/two-sum.java"
            value={noteForm.solutionUrl}
            onChange={(e) => setNoteForm((prev) => ({ ...prev, solutionUrl: e.target.value }))}
          />

          <Textarea
            label="Personal notes & approach"
            rows={5}
            placeholder="Time/space complexity, edge cases, key pattern..."
            value={noteForm.notes}
            onChange={(e) => setNoteForm((prev) => ({ ...prev, notes: e.target.value }))}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setActiveQuestion(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingNotes}>
              Save progress
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
