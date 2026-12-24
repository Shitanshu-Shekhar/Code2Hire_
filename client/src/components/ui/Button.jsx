import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-accent text-accent-ink hover:bg-accent-hover border border-transparent shadow-sm',
  brand:
    'bg-accent text-accent-ink hover:bg-accent-hover shadow-sm border border-transparent',
  secondary:
    'bg-surface text-ink border border-border hover:bg-surface-hover hover:border-border-strong',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink hover:bg-surface-hover border border-transparent',
  danger:
    'bg-error text-white hover:brightness-110 active:brightness-95 border border-transparent shadow-sm',
  subtle:
    'bg-surface-secondary text-ink border border-border hover:bg-surface-hover hover:border-border-strong',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  lg: 'h-10 px-4 text-sm gap-2',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-main disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
});
