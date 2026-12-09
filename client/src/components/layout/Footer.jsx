import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';

export function Footer() {
  return (
    <footer className="border-t border-border bg-[#F7F8FF] dark:bg-[#0b0e18]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-border">
          <div className="md:col-span-5 space-y-3">
            <Logo showTagline />
            <p className="text-xs text-ink-secondary leading-relaxed max-w-sm pt-1">
              An AI-powered placement preparation platform built to unify DSA practice, company
              readiness checklists, resume auditing, and mock interviews in one workspace.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <p className="font-semibold text-ink">Platform</p>
              <ul className="space-y-2 text-ink-secondary">
                <li>
                  <a href="#features" className="hover:text-ink transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-ink transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#inside-app" className="hover:text-ink transition-colors">
                    Inside the App
                  </a>
                </li>
                <li>
                  <a href="#why-code2hire" className="hover:text-ink transition-colors">
                    About
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-ink">Workspace</p>
              <ul className="space-y-2 text-ink-secondary">
                <li>
                  <Link to="/dsa" className="hover:text-ink transition-colors">
                    DSA Tracker
                  </Link>
                </li>
                <li>
                  <Link to="/companies" className="hover:text-ink transition-colors">
                    Company Prep
                  </Link>
                </li>
                <li>
                  <Link to="/resume-analyzer" className="hover:text-ink transition-colors">
                    AI Resume Analyzer
                  </Link>
                </li>
                <li>
                  <Link to="/mock-interview" className="hover:text-ink transition-colors">
                    AI Mock Interview
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-ink">Account</p>
              <ul className="space-y-2 text-ink-secondary">
                <li>
                  <Link to="/login" className="hover:text-ink transition-colors">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-ink transition-colors">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link to="/contests" className="hover:text-ink transition-colors">
                    Contest Calendar
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-ink-muted">
          <p>Code2Hire — Prepare Smart. Practice Better. Get Hired.</p>
          <p>Developed by Shitanshu Shekhar</p>
        </div>
      </div>
    </footer>
  );
}
