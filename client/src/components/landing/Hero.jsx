import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'framer-motion';
import { Button } from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';
import { DashboardPreview } from './DashboardPreview';

const HEADLINE_PHRASES = [
  { text: 'Your Preparation.', highlight: false },
  { text: 'Your Progress.', highlight: false },
  { text: 'Your Next Opportunity.', highlight: true },
];

const TRUST_ITEMS = [
  'Your progress stays private',
  '150 hand-picked interview problems',
  'See exactly where you stand',
];

const STUDENT_AVATARS = [
  { initials: 'SS', bg: 'bg-blue-600 text-white dark:bg-surface-elevated dark:text-ink dark:border dark:border-border' },
  { initials: 'AK', bg: 'bg-sky-500 text-white dark:bg-surface-elevated dark:text-ink dark:border dark:border-border' },
  { initials: 'PR', bg: 'bg-indigo-600 text-white dark:bg-surface-elevated dark:text-ink dark:border dark:border-border' },
  { initials: 'NM', bg: 'bg-slate-700 text-white dark:bg-surface-elevated dark:text-ink dark:border dark:border-border' },
  { initials: 'RV', bg: 'bg-blue-500 text-white dark:bg-surface-elevated dark:text-ink dark:border dark:border-border' },
];

export function Hero() {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);

  const spotlightColor = isDark ? 'rgba(255, 255, 255, 0.045)' : 'rgba(37, 99, 235, 0.09)';
  const spotlightBackground = useMotionTemplate`radial-gradient(480px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-999);
    mouseY.set(-999);
  };

  const scrollToFeatures = (e) => {
    const target = typeof document !== 'undefined' ? document.querySelector('#features') : null;
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const headlineContainer = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.12,
      },
    },
  };

  const headlineItem = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden border-b border-border bg-surface-main"
    >
      {/* Dot-grid pattern fading toward edges */}
      <div aria-hidden="true" className="absolute inset-0 c2h-dot-grid pointer-events-none" />

      {/* Soft radial glow behind headline */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_62%_48%_at_50%_18%,rgba(37,99,235,0.12),rgba(79,70,229,0.05)_50%,transparent_80%)] dark:bg-[radial-gradient(ellipse_62%_48%_at_50%_18%,rgba(229,229,229,0.05),transparent_75%)]"
      />

      {/* 2 Slow-floating blurred gradient blobs (light theme only for crisp matte charcoal dark mode) */}
      <motion.div
        aria-hidden="true"
        className="dark:hidden absolute -top-24 left-[8%] w-72 h-72 rounded-full bg-blue-400/15 blur-3xl pointer-events-none"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 32, -18, 0], y: [0, 22, -14, 0] }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="dark:hidden absolute top-16 right-[6%] w-80 h-80 rounded-full bg-indigo-400/15 blur-3xl pointer-events-none"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -28, 16, 0], y: [0, -18, 24, 0] }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Desktop cursor-following spotlight */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 pointer-events-none"
          style={{ background: spotlightBackground }}
        />
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          {/* Shimmer Pill Badge with New tag */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="inline-flex justify-center"
          >
            <div className="relative overflow-hidden c2h-badge-shimmer inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-border bg-surface/90 dark:bg-surface-elevated/90 text-xs font-medium text-ink shadow-sm">
              <span className="px-1.5 py-0.5 rounded-full bg-accent text-accent-ink dark:bg-[#D6B45A]/15 dark:text-[#D6B45A] text-[10px] font-semibold leading-none tracking-wide">
                New
              </span>
              <span className="text-accent font-medium">
                Learn. Practice. Prepare. Get Hired.
              </span>
            </div>
          </motion.div>

          {/* Staggered Headline */}
          <motion.h1
            variants={headlineContainer}
            initial="hidden"
            animate="visible"
            className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-ink leading-[1.12]"
          >
            <span className="sr-only">
              Your Preparation. Your Progress. Your Next Opportunity.
            </span>
            {HEADLINE_PHRASES.map((phrase, idx) => (
              <motion.span
                key={phrase.text}
                aria-hidden="true"
                variants={headlineItem}
                className={`inline-block ${idx < HEADLINE_PHRASES.length - 1 ? 'mr-2.5' : ''} ${
                  phrase.highlight
                    ? 'bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] dark:from-[#FFFFFF] dark:via-[#E5E5E5] dark:to-[#A1A1AA] bg-clip-text text-transparent'
                    : ''
                }`}
              >
                {phrase.text}
              </motion.span>
            ))}
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25, ease: 'easeOut' }}
            className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl mx-auto"
          >
            Everything you need to prepare for software engineering interviews, track your coding
            progress and improve your placement readiness.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.34, ease: 'easeOut' }}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <Link
              to="/register"
              className="group inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-medium rounded-lg bg-accent text-accent-ink hover:bg-accent-hover shadow-sm hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-6px_rgba(37,99,235,0.48)] dark:hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.65)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <a href="#features" onClick={scrollToFeatures}>
              <Button
                variant="secondary"
                size="lg"
                className="h-11 rounded-lg px-6 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Explore Features
              </Button>
            </a>
          </motion.div>

          {/* Trust Row */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.42 }}
            className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-secondary"
          >
            {TRUST_ITEMS.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>{item}</span>
              </span>
            ))}
          </motion.div>

          {/* Social Proof Avatar Stack */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.48 }}
            className="pt-1 flex flex-wrap items-center justify-center gap-3"
          >
            <div className="flex items-center -space-x-2" aria-hidden="true">
              {STUDENT_AVATARS.map((av) => (
                <span
                  key={av.initials}
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-semibold ring-2 ring-surface ${av.bg}`}
                >
                  {av.initials}
                </span>
              ))}
            </div>
            <p className="text-xs font-medium text-ink-muted">
              Join students preparing for top tech companies
            </p>
          </motion.div>
        </div>

        {/* 3D Scroll-linked Dashboard Preview */}
        <DashboardPreview />
      </div>
    </section>
  );
}
