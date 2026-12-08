import { Terminal } from 'lucide-react';

export function Logo({ size = 'md', showTagline = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex items-center justify-center rounded-md bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 ${
          size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'
        }`}
      >
        <Terminal className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </div>
      <div className="leading-none">
        <span className="font-semibold tracking-tight text-ink text-sm">Code2Hire</span>
        {showTagline && (
          <span className="block text-[11px] text-ink-muted mt-0.5">
            Prepare Smart. Practice Better.
          </span>
        )}
      </div>
    </div>
  );
}
