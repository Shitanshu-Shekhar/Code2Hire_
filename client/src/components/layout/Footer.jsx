import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-secondary/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Logo showTagline />
          <p className="text-xs text-ink-muted mt-3">
            Built by Shitanshu Shekhar for software engineering campus placement preparation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-ink-secondary">
          <a href="#features" className="hover:text-ink transition-colors">
            Features
          </a>
          <a href="#workflow" className="hover:text-ink transition-colors">
            Workflow
          </a>
          <Link to="/login" className="hover:text-ink transition-colors">
            Log in
          </Link>
          <Link to="/register" className="hover:text-ink transition-colors">
            Create account
          </Link>
        </div>
      </div>
    </footer>
  );
}
