export function ProgressBar({ value = 0, max = 100, className = '', barClassName = '' }) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className={`w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full transition-all duration-300 ${
          barClassName || 'bg-[#2563EB] dark:bg-blue-500'
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
