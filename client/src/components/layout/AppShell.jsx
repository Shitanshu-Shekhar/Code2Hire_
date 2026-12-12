import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ExternalLink,
  Mic,
  Compass,
  Trophy,
  TrendingUp,
  BookOpen,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { searchService } from '../../services/searchService';
import { DifficultyBadge } from '../ui/Badge';

const SIDEBAR_STORAGE_KEY = 'code2hire_sidebar_collapsed';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/dsa', label: 'DSA Tracker', icon: Code2 },
      { to: '/companies', label: 'Company Preparation', icon: Building2 },
      { to: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
      { to: '/cp-hub', label: 'Competitive Hub', icon: Trophy },
      { to: '/contests', label: 'Upcoming Contests', icon: CalendarDays },
    ],
  },
  {
    label: 'AI Preparation',
    items: [
      { to: '/resume-analyzer', label: 'Resume Analyzer', icon: FileSearch },
      { to: '/voice-interview', label: 'Voice Interview', icon: Mic },
      { to: '/mock-interview', label: 'Text Mock Interview', icon: MessageSquareCode },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/placement-readiness', label: 'Placement Readiness', icon: Compass },
      { to: '/cp-contests', label: 'CP Contest History', icon: TrendingUp },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: UserCircle },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ALL_PAGES = NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label })));

export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  );
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  // Global Search (Ctrl+K)
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [searchResults, setSearchResults] = useState({
    questions: [],
    companies: [],
    bookmarks: [],
  });
  const [searching, setSearching] = useState(false);

  // Sync sidebar preference from Settings page
  useEffect(() => {
    const onPref = (e) => setCollapsed(Boolean(e.detail));
    window.addEventListener('code2hire:sidebar-pref', onPref);
    return () => window.removeEventListener('code2hire:sidebar-pref', onPref);
  }, []);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        setPaletteQuery('');
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close profile menu on outside click
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClick = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [profileMenuOpen]);

  // Fetch live global search results when modal is open
  useEffect(() => {
    if (!paletteOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchService.search(paletteQuery);
        if (active) setSearchResults(res.data);
      } catch {
        // ignore transient search errors
      } finally {
        if (active) setSearching(false);
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [paletteOpen, paletteQuery]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  };

  const filteredPages = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return ALL_PAGES;
    return ALL_PAGES.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [paletteQuery]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const userInitials = useMemo(() => {
    const parts = (user?.name || 'S').trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }, [user?.name]);

  const renderSidebar = (isMobile = false) => {
    const isRail = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full">
        <div
          className={`h-14 flex items-center border-b border-border shrink-0 ${
            isRail ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <NavLink
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="focus:outline-none"
          >
            {isRail ? (
              <>
                <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7 rounded-lg dark:hidden" aria-label="Code2Hire">
                  <rect x="2" y="2" width="60" height="60" rx="14" fill="#2563EB" />
                  <path d="M21 27L12.5 34L21 41" stroke="#DBEAFE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M43 27L51.5 34L43 41" stroke="#DBEAFE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M24.5 27.5C25.5 23.8 28.8 22 32.5 22.5C36 23 38 25.8 36.5 29.2C34.8 33 27 36.5 24 44.5H37.5" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7 rounded-lg hidden dark:block" aria-label="Code2Hire">
                  <rect x="2" y="2" width="60" height="60" rx="14" fill="#191A1C" stroke="#292A2D" strokeWidth="2.5" />
                  <path d="M21 27L12.5 34L21 41" stroke="#A1A1AA" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M43 27L51.5 34L43 41" stroke="#A1A1AA" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M24.5 27.5C25.5 23.8 28.8 22 32.5 22.5C36 23 38 25.8 36.5 29.2C34.8 33 27 36.5 24 44.5H37.5" stroke="#F5F5F5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </>
            ) : (
              <Logo size="sm" />
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              className="p-1 text-ink-muted hover:text-ink"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isRail && (
              <button
                type="button"
                onClick={toggleCollapsed}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="p-1 rounded text-ink-muted hover:text-ink hover:bg-surface-secondary transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!isRail && (
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={isRail ? item.label : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `group relative flex items-center ${
                          isRail ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-2.5 py-2'
                        } text-xs font-medium rounded-lg transition-colors ${
                          isActive
                            ? 'bg-nav-active text-nav-active-text border border-nav-active-border dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                            : 'text-ink-secondary hover:text-ink hover:bg-surface-hover border border-transparent'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isRail && <span className="truncate">{item.label}</span>}
                      {isRail && (
                        <span className="pointer-events-none absolute left-full ml-2 px-2 py-1 rounded bg-slate-900 text-white dark:bg-[#222326] dark:text-[#F5F5F5] dark:border dark:border-[#292A2D] text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-md">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-2.5 border-t border-border space-y-1.5 shrink-0">
          {isRail && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center py-2 text-ink-muted hover:text-ink hover:bg-surface-secondary rounded-md transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {!isRail && (
            <div className="px-2.5 py-2 rounded-md bg-surface border border-border">
              <p className="text-xs font-medium text-ink truncate">{user?.name || 'Student'}</p>
              <p className="text-[11px] text-ink-muted truncate">
                {user?.targetRole || 'Software Engineer'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title={isRail ? 'Sign out' : undefined}
            className={`w-full flex items-center ${
              isRail ? 'justify-center py-2.5' : 'gap-2 px-2.5 py-2'
            } text-xs font-medium text-ink-secondary hover:text-red-600 dark:hover:text-red-400 hover:bg-surface-secondary rounded-md transition-colors`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isRail && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  };

  const currentSectionLabel = useMemo(() => {
    const matched = ALL_PAGES.find((p) => location.pathname.startsWith(p.to));
    return matched?.label || 'Workspace';
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex bg-surface-content text-ink">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-border bg-surface-sidebar sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/55" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] bg-surface-sidebar border-r border-border h-full z-10">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 border-b border-border bg-surface-main/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-1.5 rounded-md border border-border text-ink-secondary hover:text-ink"
            >
              <Menu className="w-4 h-4" />
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <span>Code2Hire</span>
              <span>/</span>
              <span className="text-ink font-semibold">{currentSectionLabel}</span>
            </span>

            <button
              type="button"
              onClick={() => {
                setPaletteQuery('');
                setPaletteOpen(true);
              }}
              className="inline-flex items-center gap-2.5 h-8 px-3 rounded-lg border border-border bg-surface-secondary/70 hover:border-border-strong text-xs text-ink-muted hover:text-ink transition-colors sm:min-w-[240px] justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Search questions, companies, pages...</span>
                <span className="sm:hidden">Search...</span>
              </span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-border rounded">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {/* User Profile Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((p) => !p)}
                aria-expanded={profileMenuOpen}
                className="inline-flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-md border border-border bg-surface hover:bg-surface-secondary transition-colors text-xs"
              >
                <span className="w-5 h-5 rounded-full bg-accent-subtle text-ink border border-accent-border font-semibold text-[11px] flex items-center justify-center">
                  {userInitials}
                </span>
                <span className="hidden sm:inline font-medium text-ink max-w-[120px] truncate">
                  {user?.name?.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-border bg-surface shadow-lg py-1.5 z-50 animate-toast-in">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-semibold text-ink truncate">{user?.name}</p>
                    <p className="text-[11px] text-ink-muted truncate">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-ink-secondary hover:text-ink hover:bg-surface-secondary flex items-center gap-2"
                    >
                      <UserCircle className="w-3.5 h-3.5" />
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-ink-secondary hover:text-ink hover:bg-surface-secondary flex items-center gap-2"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleTheme();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-ink-secondary hover:text-ink hover:bg-surface-secondary flex items-center gap-2"
                    >
                      {theme === 'dark' ? (
                        <Sun className="w-3.5 h-3.5" />
                      ) : (
                        <Moon className="w-3.5 h-3.5" />
                      )}
                      {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                    </button>
                  </div>
                  <div className="pt-1 border-t border-border">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full px-3 py-1.5 text-left text-xs text-red-600 dark:text-red-400 hover:bg-surface-secondary flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main key={location.pathname} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-page-enter">
          <Outlet />
        </main>
      </div>

      {/* Global Search Overlay (Ctrl+K) */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 p-4 bg-black/50 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPaletteOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-surface border border-border rounded-lg shadow-xl overflow-hidden animate-toast-in">
            <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-border">
              <Search className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Search pages, LeetCode questions, companies, or bookmarks..."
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

            <div className="max-h-96 overflow-y-auto p-2 space-y-3">
              {/* Navigation Pages */}
              {filteredPages.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    Pages
                  </p>
                  <div className="space-y-0.5">
                    {filteredPages.slice(0, 6).map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => {
                            navigate(item.to);
                            setPaletteOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-md hover:bg-surface-secondary text-left transition-colors"
                        >
                          <span className="inline-flex items-center gap-2 font-medium text-ink">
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
                  </div>
                </div>
              )}

              {/* DSA Questions */}
              {searchResults.questions?.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    DSA Questions
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.questions.map((q) => (
                      <div
                        key={q._id}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 text-xs rounded-md hover:bg-surface-secondary transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            navigate(`/dsa?search=${encodeURIComponent(q.title)}`);
                            setPaletteOpen(false);
                          }}
                          className="flex-1 text-left font-medium text-ink truncate"
                        >
                          {q.title}{' '}
                          <span className="text-ink-muted font-normal">· {q.topic}</span>
                        </button>
                        <div className="flex items-center gap-2 shrink-0">
                          <DifficultyBadge difficulty={q.difficulty} />
                          <a
                            href={q.problemUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Open problem link"
                            className="text-ink-muted hover:text-ink"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Companies */}
              {searchResults.companies?.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    Companies
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.companies.map((c) => (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => {
                          navigate(`/companies/${c.slug}`);
                          setPaletteOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-md hover:bg-surface-secondary text-left transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <Building2 className="w-3.5 h-3.5 text-ink-muted" />
                          {c.name}
                        </span>
                        <span className="text-[11px] text-ink-muted truncate max-w-[180px]">
                          {c.roleFocus}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bookmarks */}
              {searchResults.bookmarks?.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    Bookmarks
                  </p>
                  <div className="space-y-0.5">
                    {searchResults.bookmarks.map((bm) => {
                      const label = bm.questionId?.title || bm.companyId?.name;
                      if (!label) return null;
                      return (
                        <button
                          key={bm._id}
                          type="button"
                          onClick={() => {
                            if (bm.companyId?.slug) {
                              navigate(`/companies/${bm.companyId.slug}`);
                            } else if (bm.questionId?.title) {
                              navigate(`/dsa?search=${encodeURIComponent(bm.questionId.title)}`);
                            }
                            setPaletteOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-md hover:bg-surface-secondary text-left transition-colors"
                        >
                          <span className="inline-flex items-center gap-2 font-medium text-ink">
                            <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                            {label}
                          </span>
                          <span className="text-[11px] text-ink-muted capitalize">
                            {bm.itemType}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {searching && (
                <p className="px-2.5 py-1 text-[11px] font-mono text-ink-muted">
                  Searching workspace...
                </p>
              )}
            </div>

            <div className="px-3.5 py-2 border-t border-border bg-surface-secondary/50 flex items-center justify-between text-[11px] text-ink-muted">
              <span>Search across pages, 90 DSA problems, 8 companies, and bookmarks</span>
              <span className="font-mono">Ctrl + K</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
