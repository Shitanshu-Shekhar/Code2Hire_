import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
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

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none shrink-0">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-ink-secondary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-ink transition-colors py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to="/dashboard" className="hidden sm:inline-flex">
              <Button variant="brand" size="sm" className="rounded-full px-4">
                Open Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm" className="rounded-full px-3.5">
                  Sign in
                </Button>
              </Link>
              <Link to="/register" className="hidden sm:inline-flex">
                <Button variant="brand" size="sm" className="rounded-full px-4">
                  Get Started
                </Button>
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 rounded-md border border-border text-ink-secondary hover:text-ink"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-4 space-y-3 animate-toast-in">
          <div className="flex flex-col space-y-2 text-xs font-medium text-ink-secondary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="pt-2 border-t border-border flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard" className="w-full" onClick={() => setMobileOpen(false)}>
                <Button variant="brand" size="sm" className="w-full rounded-full">
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" size="sm" className="w-full rounded-full">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="brand" size="sm" className="w-full rounded-full">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
