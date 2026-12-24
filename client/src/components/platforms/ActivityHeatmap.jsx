import { useMemo } from 'react';

function getIntensityClass(count) {
  if (!count || count <= 0) return 'bg-surface-tertiary dark:bg-[#141517] dark:border dark:border-[#2A2B30]';
  if (count === 1) return 'bg-blue-200 dark:bg-[#303136]';
  if (count <= 3) return 'bg-blue-400 dark:bg-[#71717A]';
  return 'bg-accent';
}

export function ActivityHeatmap({
  days = [],
  mode = 'total',
  title = 'Coding Activity Heatmap',
  subtitle = 'Daily public submissions across connected platforms',
}) {
  const { weeks, totalCount, activeDays } = useMemo(() => {
    const padded = [...days];
    if (padded.length > 0) {
      const firstDay = new Date(`${padded[0].date}T00:00:00Z`).getUTCDay();
      for (let i = 0; i < firstDay; i += 1) {
        padded.unshift(null);
      }
    }

    const grouped = [];
    for (let i = 0; i < padded.length; i += 7) {
      grouped.push(padded.slice(i, i + 7));
    }

    let sum = 0;
    let active = 0;
    for (const d of days) {
      const val =
        mode === 'leetcode'
          ? d.leetcode
          : mode === 'codeforces'
            ? d.codeforces
            : d.total;
      if (val > 0) {
        sum += val;
        active += 1;
      }
    }

    return { weeks: grouped, totalCount: sum, activeDays: active };
  }, [days, mode]);

  if (!days || days.length === 0) {
    return (
      <div className="p-6 rounded-lg border border-dashed border-border text-center text-xs text-ink-muted">
        No activity calendar data available for this window.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-ink-muted">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <span className="font-mono">
            <strong className="text-ink">{totalCount}</strong> submissions ·{' '}
            <strong className="text-ink">{activeDays}</strong> active days
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1 min-w-max">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-1">
              {week.map((day, dIdx) => {
                if (!day) {
                  return <span key={`pad-${wIdx}-${dIdx}`} className="w-3 h-3 rounded-[2px]" />;
                }
                const value =
                  mode === 'leetcode'
                    ? day.leetcode
                    : mode === 'codeforces'
                      ? day.codeforces
                      : day.total;
                return (
                  <span
                    key={day.date}
                    title={`${day.date}: ${value} submission${value === 1 ? '' : 's'}${
                      mode === 'total'
                        ? ` (LC: ${day.leetcode || 0}, CF: ${day.codeforces || 0})`
                        : ''
                    }`}
                    className={`w-3 h-3 rounded-[2px] transition-transform duration-100 hover:scale-125 ${getIntensityClass(
                      value
                    )}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-ink-muted">
        <span>{days[0]?.date}</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[2px] bg-surface-tertiary dark:bg-[#141517] dark:border dark:border-[#2A2B30]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-200 dark:bg-[#303136]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-400 dark:bg-[#71717A]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-accent" />
          <span>More</span>
        </div>
        <span>{days[days.length - 1]?.date}</span>
      </div>
    </div>
  );
}
