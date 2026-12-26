import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Code2,
  Compass,
  FileSearch,
  Mic,
  Trophy,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

const SLIDES = [
  {
    headline: 'Your Placement Journey Starts Here.',
    caption:
      'Everything you need to prepare smarter, practice better and become interview-ready — all in one platform.',
  },
  {
    headline: 'Master DSA & Target Companies.',
    caption:
      'Track curated coding sheets, company-specific checklists, and LeetCode + Codeforces analytics in one workspace.',
  },
  {
    headline: 'AI Resume & Voice Interviews.',
    caption:
      'Run PDF compatibility audits and adaptive voice mock interviews grounded in real feedback.',
  },
];

const FEATURE_TAGS = [
  { icon: Code2, label: 'DSA Tracking' },
  { icon: Building2, label: 'Company Prep' },
  { icon: FileSearch, label: 'Resume AI' },
  { icon: Mic, label: 'Voice Interviews' },
  { icon: Trophy, label: 'CP Analytics' },
  { icon: Compass, label: 'Readiness Score' },
];

export function AuthSplitLayout({ children }) {
  const prefersReducedMotion = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const activeSlide = SLIDES[slideIdx];

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden w-full overflow-x-hidden bg-[#F8FAFC] dark:bg-[#101112] text-[#172033] dark:text-[#F5F5F5] flex flex-col items-center justify-center p-0 sm:p-4 lg:p-6">
      {/* Outer Centered Framed Split Card (matches reference proportions) */}
      <div className="w-full max-w-[1080px] min-h-dvh sm:min-h-0 lg:h-[min(680px,calc(100dvh-3rem))] sm:rounded-2xl sm:border border-[#E2E8F0] dark:border-[#303136] bg-[#FFFFFF] dark:bg-[#191A1C] shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] flex flex-col lg:grid lg:grid-cols-12 sm:p-3 overflow-hidden">
        {/* Mobile / Tablet Compact Header (< lg) */}
        <header className="lg:hidden h-14 px-4 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#303136] bg-[#FFFFFF] dark:bg-[#191A1C]">
          <Link
            to="/"
            className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#E5E5E5]"
          >
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="text-xs font-medium px-2.5 py-1 rounded-full border border-[#E2E8F0] dark:border-[#303136] text-[#64748B] dark:text-[#A1A1AA] hover:text-[#172033] dark:hover:text-[#F5F5F5] transition-colors"
            >
              Website →
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* LEFT COLUMN — Inset Rounded Visual Card (~48% desktop: 6/12 cols) */}
        <aside className="hidden lg:flex lg:col-span-6 relative rounded-xl overflow-hidden flex-col justify-between p-6 xl:p-7 border border-[#DBEAFE] dark:border-[#292A2D] bg-gradient-to-br from-[#EFF6FF] via-[#F5F9FF] to-[#DBEAFE] dark:bg-none dark:bg-[#121315] text-[#172033] dark:text-white select-none">
          {/* Layered Architectural Waves & Subtle Grid SVG (Clean Light Blue in Light, Matte Charcoal in Dark) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_12%,rgba(37,99,235,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_90%_70%_at_50%_15%,rgba(255,255,255,0.06),transparent_68%)]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 600 700"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-85 dark:opacity-50"
          >
            <path
              d="M-40 430 C 120 340, 290 480, 640 370 L 640 720 L -40 720 Z"
              className="fill-[#DBEAFE]/75 dark:fill-[#1A1B1E]/90"
            />
            <path
              d="M-40 500 C 180 420, 360 560, 640 465 L 640 720 L -40 720 Z"
              className="fill-[#BFDBFE]/55 dark:fill-[#0D0E10]/95"
            />
          </svg>
          <div
            aria-hidden="true"
            className="absolute inset-0 c2h-dot-grid opacity-75 dark:opacity-55 pointer-events-none"
          />

          {/* Top Bar Inside Left Card: Logo + "Back to website ->" Pill */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-white/60"
            >
              <Logo size="md" />
            </Link>

            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border border-[#BFDBFE] dark:border-white/15 text-xs font-medium text-[#1E3A8A] hover:text-[#2563EB] dark:text-white/90 dark:hover:text-white backdrop-blur-md shadow-sm transition-all"
            >
              <span>Back to website</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Middle Quiet Space with Compact Feature Chips */}
          <div className="relative z-10 my-auto pt-10 pb-4 flex flex-wrap gap-2 max-w-md">
            {FEATURE_TAGS.map((tag) => {
              const Icon = tag.icon;
              return (
                <span
                  key={tag.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/85 dark:bg-white/[0.07] border border-[#BFDBFE]/80 dark:border-white/[0.1] text-[11px] font-medium text-[#1E293B] dark:text-white/80 backdrop-blur-sm shadow-[0_1px_2px_rgba(37,99,235,0.06)] dark:shadow-none"
                >
                  <Icon className="w-3 h-3 text-[#2563EB] dark:text-[#D4D4D8]" />
                  <span>{tag.label}</span>
                </span>
              );
            })}
          </div>

          {/* Bottom Typography + 3-Bar Carousel Indicators */}
          <div className="relative z-10 space-y-5">
            <div className="min-h-[96px] flex flex-col justify-end">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIdx}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="space-y-2"
                >
                  <h1 className="text-2xl xl:text-[28px] font-semibold tracking-tight text-[#172033] dark:text-white leading-[1.2]">
                    {activeSlide.headline}
                  </h1>
                  <p className="text-xs xl:text-[13px] text-[#475569] dark:text-white/70 leading-relaxed max-w-md">
                    {activeSlide.caption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Horizontal Pill Step Indicators */}
            <div className="flex items-center gap-2" role="tablist" aria-label="Workspace highlights">
              {SLIDES.map((s, idx) => {
                const isActive = idx === slideIdx;
                return (
                  <button
                    key={s.headline}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1}: ${s.headline}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-white/70 ${
                      isActive
                        ? 'w-8 bg-[#2563EB] dark:bg-white'
                        : 'w-4 bg-[#93C5FD] hover:bg-[#60A5FA] dark:bg-white/30 dark:hover:bg-white/50'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN — Clean Open Form Area (~52% desktop: 6/12 cols) */}
        <main className="lg:col-span-6 lg:h-full lg:overflow-y-auto flex-1 flex flex-col justify-between px-5 sm:px-10 xl:px-12 py-5 lg:py-6">
          {/* Desktop Top-Right Theme Toggle */}
          <div className="hidden lg:flex items-center justify-end shrink-0">
            <ThemeToggle />
          </div>

          <div className="my-auto w-full max-w-[380px] mx-auto py-2">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </div>

          <div className="pt-2 text-center lg:text-right text-[11px] text-[#64748B] dark:text-[#71717A] shrink-0">
            Code2Hire · Prepare Smart. Practice Better.
          </div>
        </main>
      </div>
    </div>
  );
}
