import { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';

export function CourseResourceCard({
  resource,
  onUpdateProgress,
  onToggleBookmark,
  busyId = '',
}) {
  const [expanded, setExpanded] = useState(false);
  const isBusy = busyId === resource.id;

  const handleModuleToggle = (modTitle) => {
    const current = new Set(resource.completedModules || []);
    if (current.has(modTitle)) {
      current.delete(modTitle);
    } else {
      current.add(modTitle);
    }
    onUpdateProgress(resource.id, {
      completedModules: Array.from(current),
      lastModuleTitle: modTitle,
    });
  };

  const handleToggleComplete = () => {
    const nextComplete = resource.status !== 'completed';
    onUpdateProgress(resource.id, { markComplete: nextComplete });
  };

  return (
    <Card className="flex flex-col justify-between gap-4 hover:border-accent-border transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {resource.language && <Badge variant="blue">{resource.language}</Badge>}
            {!resource.language && resource.subject && (
              <Badge variant="blue">{resource.subject}</Badge>
            )}
            <Badge variant="neutral">{resource.format}</Badge>
            {resource.status === 'completed' && <Badge variant="green">Completed</Badge>}
            {resource.status === 'in_progress' && <Badge variant="amber">In Progress</Badge>}
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => onToggleBookmark(resource.id)}
            aria-label={
              resource.isBookmarked
                ? `Remove ${resource.title} bookmark`
                : `Bookmark ${resource.title}`
            }
            className={`p-1.5 rounded-md border transition-colors shrink-0 ${
              resource.isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-border text-ink-muted hover:text-ink hover:bg-surface-secondary'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${resource.isBookmarked ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink leading-snug">{resource.title}</h3>
          <p className="text-[11px] font-mono text-ink-muted mt-0.5">{resource.attribution}</p>
          <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
            {resource.description}
          </p>
        </div>

        {/* Course Completion Progress */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-ink-muted">
              Modules completed: <strong className="text-ink">{resource.completedCount}</strong> /{' '}
              {resource.totalModules}
            </span>
            <span className="font-mono font-semibold text-accent">{resource.progressPercent}%</span>
          </div>
          <ProgressBar value={resource.progressPercent} />
        </div>
      </div>

      {/* Expandable Syllabus Checklist */}
      {expanded && resource.modules?.length > 0 && (
        <div className="border-t border-border pt-3 space-y-1.5">
          <p className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-1">
            Module Checklist
          </p>
          {resource.modules.map((mod) => {
            const done =
              resource.status === 'completed' ||
              (resource.completedModules || []).includes(mod);
            return (
              <button
                key={mod}
                type="button"
                disabled={isBusy}
                onClick={() => handleModuleToggle(mod)}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left text-xs hover:bg-surface-secondary transition-colors"
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                )}
                <span className={done ? 'line-through text-ink-muted' : 'text-ink'}>{mod}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Card Actions */}
      <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink px-2 py-1.5 rounded-md hover:bg-surface-secondary transition-colors"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Hide Modules
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Track Modules ({resource.completedCount}/{resource.totalModules})
              </>
            )}
          </button>

          <Button
            size="sm"
            variant={resource.status === 'completed' ? 'secondary' : 'subtle'}
            disabled={isBusy}
            onClick={handleToggleComplete}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                resource.status === 'completed' ? 'text-emerald-600 dark:text-emerald-400' : ''
              }`}
            />
            {resource.status === 'completed' ? 'Completed' : 'Mark Complete'}
          </Button>
        </div>

        <a href={resource.url} target="_blank" rel="noreferrer">
          <Button size="sm" variant="brand">
            <PlayCircle className="w-3.5 h-3.5" />
            Open Resource
            <ExternalLink className="w-3 h-3" />
          </Button>
        </a>
      </div>
    </Card>
  );
}
