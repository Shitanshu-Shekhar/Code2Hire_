const BADGE_VARIANTS = {
  neutral: 'bg-surface-tertiary text-ink-secondary border-border',
  blue: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-[#202124] dark:text-[#E5E5E5] dark:border-[#303136]',
  gold: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#D6B45A]/12 dark:text-[#D6B45A] dark:border-[#D6B45A]/30',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-success-subtle dark:text-success-ink dark:border-success-border',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-warning-subtle dark:text-warning-ink dark:border-warning-border',
  red: 'bg-red-50 text-red-700 border-red-200 dark:bg-error-subtle dark:text-error-ink dark:border-error-border',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }) {
  const variant =
    difficulty === 'Easy' ? 'green' : difficulty === 'Medium' ? 'amber' : 'red';
  return <Badge variant={variant}>{difficulty}</Badge>;
}
