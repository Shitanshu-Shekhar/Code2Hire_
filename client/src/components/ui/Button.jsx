import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#0B112B] text-white hover:bg-[#141E4A] dark:bg-[#2563EB] dark:text-white dark:hover:bg-[#1D4ED8] border border-transparent shadow-sm',
  brand:
    'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm border border-transparent',
  secondary:
    'bg-surface text-ink border border-border hover:bg-surface-secondary dark:hover:bg-surface-tertiary',
  ghost: 'bg-transparent text-ink-secondary hover:text-ink hover:bg-surface-tertiary border border-transparent',
  danger:
    'bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500 border border-transparent',
  subtle:
    'bg-surface-secondary text-ink border border-border hover:border-border-strong',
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
      className={`inline-flex items-center justify-center font-medium rounded-md transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
});
