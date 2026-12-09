export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 border border-dashed border-border-strong rounded-lg bg-surface-secondary/60 ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-lg border border-accent-border bg-accent-subtle text-accent flex items-center justify-center mb-3">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      {description && <p className="text-xs text-ink-muted mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
