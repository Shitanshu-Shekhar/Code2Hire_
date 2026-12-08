import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export function PublicNavbar() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-ink-secondary">
          <a href="#features" className="hover:text-ink transition-colors">
            Features
          </a>
          <a href="#workflow" className="hover:text-ink transition-colors">
            How it works
          </a>
          <a href="#ai-tools" className="hover:text-ink transition-colors">
            AI Modules
          </a>
          <a href="#dsa-preview" className="hover:text-ink transition-colors">
            DSA Tracker
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button size="sm">
                Open Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
