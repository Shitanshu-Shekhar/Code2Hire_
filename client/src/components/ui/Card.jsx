export function Card({ children, className = '', padding = 'p-5', ...props }) {
  return (
    <div
      className={`bg-surface border border-border rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.4)] ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <div>
        <h3 className="text-sm font-semibold text-ink tracking-tight">{title}</h3>
        {description && <p className="text-xs text-ink-muted mt-0.5">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
