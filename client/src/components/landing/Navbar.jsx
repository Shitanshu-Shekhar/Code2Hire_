import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#inside-app', label: 'Inside the App' },
  { href: '#why-code2hire', label: 'About' },
];

export function Navbar() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSmoothNav = (e, href) => {
    const target = typeof document !== 'undefined' ? document.querySelector(href) : null;
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-surface/95 dark:bg-[#101112]/95 backdrop-blur-md border-b border-border shadow-[0_1px_12px_rgba(15,23,42,0.06)] dark:shadow-[0_1px_12px_rgba(0,0,0,0.45)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* Thin Scroll Progress Bar at top edge */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#2563EB] to-[#4F46E5] dark:from-[#E5E5E5] dark:to-[#71717A] origin-left z-50 pointer-events-none"
        style={{ scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 shrink-0"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-xs font-medium text-ink-secondary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleSmoothNav(e, item.href)}
              className="group relative py-1.5 text-ink-secondary hover:text-ink transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-accent rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {isAuthenticated ? (
            <Link to="/dashboard" className="hidden sm:inline-flex">
              <Button variant="brand" size="sm" className="rounded-lg px-4">
                Open Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm" className="rounded-lg px-3.5">
                  Sign in
                </Button>
              </Link>
              <Link to="/register" className="hidden sm:inline-flex">
                <Button variant="brand" size="sm" className="rounded-lg px-4">
                  Get Started
                </Button>
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 rounded-md border border-border bg-surface text-ink-secondary hover:text-ink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-drawer"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="md:hidden overflow-hidden border-t border-border bg-surface/95 backdrop-blur-md"
          >
            <div className="px-4 py-4 space-y-3">
              <div className="flex flex-col space-y-1 text-xs font-medium text-ink-secondary">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleSmoothNav(e, item.href)}
                    className="py-2 px-2 rounded-md hover:text-ink hover:bg-surface-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
              <div className="pt-2 border-t border-border flex items-center gap-2">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="w-full" onClick={() => setMobileOpen(false)}>
                    <Button variant="brand" size="sm" className="w-full rounded-lg">
                      Open Workspace
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" size="sm" className="w-full rounded-lg">
                        Sign in
                      </Button>
                    </Link>
                    <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="brand" size="sm" className="w-full rounded-lg">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
