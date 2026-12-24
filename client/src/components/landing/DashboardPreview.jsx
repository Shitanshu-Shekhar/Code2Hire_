import { useEffect, useRef, useState } from 'react';
import { Flame, TrendingUp } from 'lucide-react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Badge } from '../ui/Badge';

const TOPIC_PROGRESS = [
  { name: 'Arrays', solved: 14, total: 16, pct: 88 },
  { name: 'Strings', solved: 10, total: 12, pct: 83 },
  { name: 'Trees', solved: 12, total: 16, pct: 75 },
  { name: 'Graphs', solved: 10, total: 16, pct: 63 },
  { name: 'DP', solved: 8, total: 16, pct: 50 },
];

// Deterministic 12 weeks x 7 days heatmap intensities (0 = inactive, 1-3 = light-to-deep blue)
const HEATMAP_LEVELS = [
  0, 1, 2, 0, 1, 3, 2,
  1, 2, 2, 1, 0, 2, 1,
  0, 1, 3, 2, 2, 1, 0,
  2, 2, 1, 3, 2, 0, 1,
  1, 0, 2, 2, 3, 2, 1,
  0, 2, 1, 1, 2, 3, 2,
  1, 3, 2, 0, 1, 2, 3,
  2, 1, 2, 3, 2, 1, 2,
  0, 1, 3, 2, 3, 2, 1,
  2, 2, 1, 2, 3, 3, 2,
  1, 3, 2, 2, 3, 2, 3,
  2, 3, 3, 2, 3, 3, 3,
];

const LEVEL_CLASSES = [
  'bg-surface-tertiary dark:bg-[#141517] border border-transparent dark:border-[#2A2B30]',
  'bg-blue-200 dark:bg-[#303136]',
  'bg-blue-400 dark:bg-[#71717A]',
  'bg-accent',
];

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TARGET_READINESS = 72;
const TARGET_SOLVED = 54;

export function DashboardPreview() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });
  const [solvedCount, setSolvedCount] = useState(TARGET_SOLVED);
  const animatedOnceRef = useRef(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [15, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  useEffect(() => {
    if (!isInView || animatedOnceRef.current) return undefined;
    animatedOnceRef.current = true;

    if (prefersReducedMotion) {
      setSolvedCount(TARGET_SOLVED);
      return undefined;
    }

    setSolvedCount(0);
    const controls = animate(0, TARGET_SOLVED, {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setSolvedCount(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, prefersReducedMotion]);

  const targetStrokeOffset =
    RING_CIRCUMFERENCE * (1 - TARGET_READINESS / 100);

  return (
    <div ref={containerRef} className="mt-14 max-w-5xl mx-auto" style={{ perspective: '1200px' }}>
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                scale,
                transformPerspective: 1200,
              }
        }
        className="p-[1px] rounded-2xl bg-gradient-to-b from-blue-500/45 via-indigo-500/20 to-border dark:from-[#3F4147] dark:via-[#303136] dark:to-[#303136] shadow-[0_24px_60px_-15px_rgba(37,99,235,0.18)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]"
      >
        <div className="rounded-[15px] bg-surface overflow-hidden">
          {/* Top Chrome Bar */}
          <div className="px-4 py-3 border-b border-border bg-surface-secondary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136]" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136]" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-[#303136]" />
              <span className="ml-2 text-xs font-mono text-ink-muted">
                code2hire.app / dashboard
              </span>
            </div>
            <Badge variant="blue">Live Workspace Preview</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Compact Sidebar */}
            <div className="hidden md:block md:col-span-3 border-r border-border p-4 bg-surface space-y-4 text-xs">
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-2">
                  Workspace
                </p>
                {['Dashboard', 'DSA Tracker', 'Company Prep', 'Contests'].map((item, idx) => (
                  <div
                    key={item}
                    className={`px-2.5 py-1.5 rounded-md font-medium ${
                      idx === 0
                        ? 'bg-nav-active text-nav-active-text border border-nav-active-border'
                        : 'text-ink-secondary'
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-2">
                  AI Intelligence
                </p>
                {['Placement Readiness', 'Resume Analyzer', 'Voice Interview'].map((item) => (
                  <div key={item} className="px-2.5 py-1.5 rounded-md text-ink-secondary">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Dashboard Main Panel */}
            <div className="md:col-span-9 p-5 sm:p-6 space-y-5 bg-surface-secondary/50 text-left">
              {/* Row 1: Readiness Ring + Problems Solved Counter + Streak Heatmap */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                {/* Circular Placement Readiness Ring */}
                <div className="sm:col-span-5 rounded-xl border border-border bg-surface p-4 flex items-center gap-4">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90" aria-hidden="true">
                      <circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="6.5"
                      />
                      <motion.circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeDasharray={RING_CIRCUMFERENCE}
                        initial={
                          prefersReducedMotion
                            ? { strokeDashoffset: targetStrokeOffset }
                            : { strokeDashoffset: RING_CIRCUMFERENCE }
                        }
                        animate={
                          isInView
                            ? { strokeDashoffset: targetStrokeOffset }
                            : { strokeDashoffset: RING_CIRCUMFERENCE }
                        }
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-base font-bold font-mono text-ink">
                      {TARGET_READINESS}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wide text-accent font-semibold">
                      Placement Readiness
                    </p>
                    <p className="text-lg font-bold text-ink mt-0.5 tabular-nums">
                      Placement Readiness {TARGET_READINESS}%
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5 inline-flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-success-ink" />
                      Target: Software Engineer
                    </p>
                  </div>
                </div>

                {/* Problems Solved Counter + Mini Metrics */}
                <div className="sm:col-span-7 rounded-xl border border-border bg-surface p-4 flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-ink-muted font-medium">Solved Progress</p>
                      <p className="text-base sm:text-lg font-bold font-mono text-ink mt-0.5 tabular-nums">
                        Problems solved: {solvedCount}/90
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-subtle border border-accent-border text-[11px] font-medium text-accent">
                      <Flame className="w-3 h-3" />
                      12-day streak
                    </span>
                  </div>

                  {/* Streak Calendar Heatmap */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-ink-muted">
                      <span>Coding Activity Heatmap (12 weeks)</span>
                      <span className="inline-flex items-center gap-1">
                        Less
                        {LEVEL_CLASSES.map((cls, idx) => (
                          <span key={idx} className={`w-2 h-2 rounded-[2px] ${cls}`} />
                        ))}
                        More
                      </span>
                    </div>
                    <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-hidden">
                      {HEATMAP_LEVELS.map((level, idx) => (
                        <span
                          key={idx}
                          title={`Day ${idx + 1}: ${level === 0 ? 'Rest day' : `${level * 2} problems logged`}`}
                          className={`w-full aspect-square max-w-[12px] rounded-[2px] transition-transform duration-150 hover:scale-125 ${LEVEL_CLASSES[level]}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Topic-wise Progress Bar List */}
              <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Topic-wise Mastery</p>
                  <span className="text-[11px] font-mono text-ink-muted">5 core DSA tracks</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {TOPIC_PROGRESS.map((topic, idx) => (
                    <div
                      key={topic.name}
                      className="p-2.5 rounded-lg border border-border bg-surface-secondary/70 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">{topic.name}</span>
                        <span className="font-mono text-[11px] text-ink-muted">
                          {topic.solved}/{topic.total}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-accent rounded-full"
                          initial={
                            prefersReducedMotion
                              ? { width: `${topic.pct}%` }
                              : { width: '0%' }
                          }
                          animate={
                            isInView ? { width: `${topic.pct}%` } : { width: '0%' }
                          }
                          transition={{
                            duration: 0.55,
                            delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.06,
                            ease: 'easeOut',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
