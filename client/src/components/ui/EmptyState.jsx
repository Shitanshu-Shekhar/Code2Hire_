export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 border border-dashed border-border rounded-lg bg-surface-secondary/40 ${className}`}
    >
      {Icon && (
        <div className="w-9 h-9 rounded-md border border-border bg-surface flex items-center justify-center text-ink-secondary mb-3">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <h4 className="text-sm font-medium text-ink">{title}</h4>
      {description && <p className="text-xs text-ink-muted mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
