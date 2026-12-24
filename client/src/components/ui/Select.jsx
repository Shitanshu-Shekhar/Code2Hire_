import { forwardRef } from 'react';

export const Select = forwardRef(function Select(
  { label, error, id, children, className = '', ...props },
  ref
) {
  const selectId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-ink">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`w-full h-9 px-3 text-sm bg-surface text-ink border border-border rounded-md hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${
          error ? 'border-error focus:border-error focus:ring-error/20' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-error-ink">{error}</p>}
    </div>
  );
});
