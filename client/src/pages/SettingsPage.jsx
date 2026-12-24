import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Moon, PanelLeft, ShieldCheck, Sun, UserCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const SIDEBAR_STORAGE_KEY = 'code2hire_sidebar_collapsed';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { notify } = useToast();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  );

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    notify(`Switched to ${nextTheme} theme.`, 'info');
  };

  const handleSidebarToggle = (collapsed) => {
    setSidebarCollapsed(collapsed);
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    window.dispatchEvent(new CustomEvent('code2hire:sidebar-pref', { detail: collapsed }));
    notify(`Sidebar preference updated (${collapsed ? 'Collapsed' : 'Expanded'}).`, 'info');
  };

  return (
    <div className="space-y-6 max-w-3xl animate-page-enter">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Workspace Settings</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Manage appearance, navigation preferences, and account security.
        </p>
      </div>

      {/* Theme Preference */}
      <Card>
        <CardHeader
          title="Appearance"
          description="Choose your preferred interface theme across all workspace pages"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            className={`p-4 rounded-lg border text-left transition-all duration-200 flex items-start justify-between ${
              theme === 'light'
                ? 'border-accent ring-1 ring-accent bg-accent-subtle/40'
                : 'border-border hover:border-border-strong hover:bg-surface-hover'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md border border-border bg-white text-slate-900 flex items-center justify-center shrink-0">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">Light Theme</p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Clean high-contrast daylight workspace
                </p>
              </div>
            </div>
            {theme === 'light' && <Check className="w-4 h-4 text-accent shrink-0" />}
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            className={`p-4 rounded-lg border text-left transition-all duration-200 flex items-start justify-between ${
              theme === 'dark'
                ? 'border-accent ring-1 ring-accent bg-accent-subtle/60'
                : 'border-border hover:border-border-strong hover:bg-surface-hover'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md border border-[#303136] bg-[#101112] text-[#F5F5F5] flex items-center justify-center shrink-0">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">Dark Theme</p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Minimal charcoal palette built for long coding sessions
                </p>
              </div>
            </div>
            {theme === 'dark' && <Check className="w-4 h-4 text-accent shrink-0" />}
          </button>
        </div>
      </Card>

      {/* Navigation Layout */}
      <Card>
        <CardHeader
          title="Sidebar Layout"
          description="Control default desktop sidebar width (can also be toggled directly from the sidebar)"
        />
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <Button
            variant={!sidebarCollapsed ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleSidebarToggle(false)}
          >
            <PanelLeft className="w-3.5 h-3.5" />
            Expanded Sidebar
          </Button>
          <Button
            variant={sidebarCollapsed ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleSidebarToggle(true)}
          >
            <PanelLeft className="w-3.5 h-3.5" />
            Collapsed Icon Rail
          </Button>
        </div>
      </Card>

      {/* Account & Session */}
      <Card>
        <CardHeader
          title="Account & Session"
          description="Your data is isolated per student account via JWT authentication"
        />
        <div className="mt-4 space-y-4 text-xs">
          <div className="p-3.5 rounded-md border border-border bg-surface-secondary/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User'}
                  className="w-9 h-9 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-surface-tertiary border border-border flex items-center justify-center text-ink font-semibold">
                  {user?.name?.charAt(0)?.toUpperCase() || 'S'}
                </div>
              )}
              <div>
                <p className="font-medium text-ink">{user?.name}</p>
                <p className="text-ink-muted">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="green">
                <ShieldCheck className="w-3 h-3 mr-1" />
                JWT Active
              </Badge>
              <Link to="/profile">
                <Button size="sm" variant="secondary">
                  <UserCircle className="w-3.5 h-3.5" />
                  Edit Profile
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div>
              <p className="font-medium text-ink">Sign out of this device</p>
              <p className="text-ink-muted mt-0.5">
                Clears your stored session token from this browser.
              </p>
            </div>
            <Button size="sm" variant="danger" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
