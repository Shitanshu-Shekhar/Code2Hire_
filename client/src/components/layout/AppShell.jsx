import { useEffect, useMemo, useState } from 'react';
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
  Search,
  Sun,
  Moon,
  ArrowRight,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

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

const QUICK_ROUTES = [
  ...NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label }))),
  { to: '/companies/wissen-technology', label: 'Wissen Technology Track', icon: Building2, group: 'Companies' },
  { to: '/companies/amazon', label: 'Amazon Track', icon: Building2, group: 'Companies' },
  { to: '/companies/microsoft', label: 'Microsoft Track', icon: Building2, group: 'Companies' },
  { to: '/companies/google', label: 'Google Track', icon: Building2, group: 'Companies' },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        setPaletteQuery('');
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCommands = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [paletteQuery]);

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
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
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

            <button
              type="button"
              onClick={() => {
                setPaletteQuery('');
                setPaletteOpen(true);
              }}
              className="inline-flex items-center gap-2 h-8 px-2.5 rounded-md border border-border bg-surface-secondary/70 hover:border-border-strong text-xs text-ink-muted hover:text-ink transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick jump...</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-border rounded">
                Ctrl K
              </kbd>
            </button>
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

      {/* Quick Command Palette Modal */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPaletteOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-surface border border-border rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-border">
              <Search className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Jump to DSA Tracker, Wissen Technology, Resume Analyzer..."
                className="flex-1 text-sm bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="text-[11px] font-mono text-ink-muted hover:text-ink px-1.5 py-0.5 border border-border rounded"
              >
                ESC
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
              {filteredCommands.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-md hover:bg-surface-secondary text-left transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5 font-medium text-ink">
                      <Icon className="w-3.5 h-3.5 text-ink-muted" />
                      {item.label}
                    </span>
                    <span className="text-[11px] text-ink-muted inline-flex items-center gap-1">
                      {item.group}
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setPaletteOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-md hover:bg-surface-secondary text-left border-t border-border mt-1 pt-2.5 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-medium text-ink">
                  {theme === 'dark' ? (
                    <Sun className="w-3.5 h-3.5 text-ink-muted" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-ink-muted" />
                  )}
                  Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme
                </span>
                <span className="text-[11px] text-ink-muted">Appearance</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
