export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 border border-dashed border-border-strong rounded-xl bg-surface-secondary/50 ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-xl border border-indigo-200/70 dark:border-border bg-surface text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-3 shadow-sm">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      {description && <p className="text-xs text-ink-muted mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
