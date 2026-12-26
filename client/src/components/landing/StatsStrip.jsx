import { useEffect, useRef, useState } from 'react';
import { BarChart3, Code2, Layers, Sparkles } from 'lucide-react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';

function AnimatedCounter({ target, suffix = '' }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const [count, setCount] = useState(target);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    if (!isInView || animatedOnceRef.current) return undefined;
    animatedOnceRef.current = true;

    if (prefersReducedMotion) {
      setCount(target);
      return undefined;
    }

    setCount(0);
    const controls = animate(0, target, {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setCount(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, target, prefersReducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

const STATS = [
  {
    icon: Code2,
    type: 'counter',
    target: 150,
    suffix: '+',
    label: '150+ curated problems',
    detail: 'Structured LeetCode placement sheet',
  },
  {
    icon: Layers,
    type: 'counter',
    target: 15,
    suffix: '',
    label: '15 DSA topics',
    detail: 'Arrays & Hashing through Graphs & DP',
  },
  {
    icon: BarChart3,
    type: 'text',
    headline: 'Real-time',
    label: 'Real-time progress analytics',
    detail: 'Live MongoDB streaks & difficulty breakdowns',
  },
  {
    icon: Sparkles,
    type: 'text',
    headline: 'AI-powered',
    label: 'AI-powered insights',
    detail: 'Gemini resume audit & voice mock interviewer',
  },
];

export function StatsStrip() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-b border-border bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.4,
                  delay: prefersReducedMotion ? 0 : idx * 0.06,
                  ease: 'easeOut',
                }}
                className="p-5 rounded-lg border border-border bg-surface hover:border-accent-border transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-8 h-8 rounded-lg bg-accent-subtle border border-accent-border text-accent flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted">0{idx + 1}</span>
                </div>
                <p className="text-2xl font-bold font-mono text-ink tracking-tight">
                  {stat.type === 'counter' ? (
                    <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                  ) : (
                    stat.headline
                  )}
                </p>
                <p className="text-xs font-semibold text-ink mt-1">{stat.label}</p>
                <p className="text-[11px] text-ink-muted mt-0.5">{stat.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
