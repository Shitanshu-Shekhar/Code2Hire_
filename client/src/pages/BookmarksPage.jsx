import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Building2, Code2, ExternalLink, Trash2 } from 'lucide-react';
import { bookmarkService } from '../services/bookmarkService';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';

export function BookmarksPage() {
  const { notify } = useToast();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await bookmarkService.listBookmarks();
        setBookmarks(res.data.bookmarks);
      } catch (err) {
        setError(err.message || 'Failed to load bookmarks.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await bookmarkService.deleteBookmark(deleteTarget._id);
      setBookmarks((prev) => prev.filter((b) => b._id !== deleteTarget._id));
      notify('Bookmark removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message || 'Could not remove bookmark.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Saved Bookmarks</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Quick revision list of bookmarked DSA problems and company tracks.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded border border-error-border bg-error-subtle text-xs text-error-ink">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-xs font-mono text-ink-muted py-12 text-center">Loading bookmarks...</p>
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Bookmark DSA problems or target companies to keep them handy for last-minute interview revision."
          action={
            <div className="flex items-center gap-2">
              <Link to="/dsa">
                <Button size="sm" variant="secondary">
                  Browse DSA
                </Button>
              </Link>
              <Link to="/companies">
                <Button size="sm" variant="secondary">
                  Browse Companies
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bm) => (
            <Card key={bm._id} padding="p-4" className="flex items-center justify-between gap-4">
              {bm.itemType === 'question' && bm.questionId ? (
                <div className="flex items-center gap-3 min-w-0">
                  <Code2 className="w-4 h-4 text-ink-muted shrink-0" />
                  <div className="min-w-0">
                    <a
                      href={bm.questionId.problemUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-ink hover:underline inline-flex items-center gap-1.5"
                    >
                      {bm.questionId.title}
                      <ExternalLink className="w-3 h-3 text-ink-muted" />
                    </a>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="neutral">{bm.questionId.topic}</Badge>
                      <DifficultyBadge difficulty={bm.questionId.difficulty} />
                      <span className="text-[11px] font-mono text-ink-muted">
                        {bm.questionId.platform}
                      </span>
                    </div>
                  </div>
                </div>
              ) : bm.companyId ? (
                <div className="flex items-center gap-3 min-w-0">
                  <Building2 className="w-4 h-4 text-ink-muted shrink-0" />
                  <div className="min-w-0">
                    <Link
                      to={`/companies/${bm.companyId.slug}`}
                      className="text-sm font-medium text-ink hover:underline"
                    >
                      {bm.companyId.name}
                    </Link>
                    <p className="text-xs text-ink-muted mt-0.5">{bm.companyId.roleFocus}</p>
                  </div>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setDeleteTarget(bm)}
                aria-label="Remove bookmark"
                className="p-1.5 text-ink-muted hover:text-error-ink rounded hover:bg-surface-hover transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Remove bookmark?"
        description="This will remove the item from your saved bookmarks list."
        confirmLabel="Remove"
      />
    </div>
  );
}
