import { forwardRef } from 'react';

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, rows = 4, className = '', ...props },
  ref
) {
  const textareaId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={`w-full px-3 py-2 text-sm bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors duration-200 resize-y disabled:opacity-60 disabled:cursor-not-allowed ${
          error ? 'border-error focus:border-error focus:ring-error/20' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-error-ink">{error}</p>}
      {!error && hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
});
