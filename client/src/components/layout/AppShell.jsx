import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  Building2,
  FileSearch,
  MessageSquareCode,
  CalendarDays,
  BarChart3,
  Bookmark,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/dsa', label: 'DSA Tracker', icon: Code2 },
      { to: '/companies', label: 'Company Prep', icon: Building2 },
      { to: '/contests', label: 'Contests', icon: CalendarDays },
    ],
  },
  {
    label: 'AI Preparation',
    items: [
      { to: '/resume-analyzer', label: 'Resume Analyzer', icon: FileSearch },
      { to: '/mock-interview', label: 'Mock Interview', icon: MessageSquareCode },
    ],
  },
  {
    label: 'Insights & Account',
    items: [
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
        <NavLink to="/dashboard" onClick={() => setMobileOpen(false)}>
          <Logo size="sm" />
        </NavLink>
        <button
          type="button"
          className="lg:hidden p-1 text-ink-muted hover:text-ink"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-surface-tertiary text-ink border border-border'
                          : 'text-ink-secondary hover:text-ink hover:bg-surface-secondary border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-border space-y-2 shrink-0">
        <div className="px-2.5 py-2 rounded-md bg-surface-secondary border border-border">
          <p className="text-xs font-medium text-ink truncate">{user?.name || 'Student'}</p>
          <p className="text-[11px] text-ink-muted truncate">{user?.targetRole || 'Software Engineer'}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-ink-secondary hover:text-red-600 dark:hover:text-red-400 hover:bg-surface-secondary rounded-md transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-surface sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-surface border-r border-border h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 border-b border-border bg-surface/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-1.5 rounded-md border border-border text-ink-secondary hover:text-ink"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-ink-muted hidden sm:inline">
              code2hire / workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-ink-muted hidden md:inline">{user?.email}</span>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
