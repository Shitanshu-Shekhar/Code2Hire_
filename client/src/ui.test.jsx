import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Button } from './components/ui/Button';
import { DifficultyBadge } from './components/ui/Badge';
import { ProgressBar } from './components/ui/ProgressBar';
import { EmptyState } from './components/ui/EmptyState';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { LandingPage } from './pages/LandingPage';
import { SettingsPage } from './pages/SettingsPage';
import { VoiceInterviewPage } from './pages/VoiceInterviewPage';
import { PlacementReadinessPage } from './pages/PlacementReadinessPage';
import { CompetitiveHubPage } from './pages/CompetitiveHubPage';
import { ContestHistoryPage } from './pages/ContestHistoryPage';
import { PlacementLearningHubPage } from './pages/PlacementLearningHubPage';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Provide minimal localStorage shim for Node SSR test environment
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

describe('Code2Hire UI Primitives & Landing Page', () => {
  it('renders Button and DifficultyBadge cleanly', () => {
    const html = renderToStaticMarkup(
      <div>
        <Button>Get Started</Button>
        <DifficultyBadge difficulty="Medium" />
        <ProgressBar value={50} max={100} />
      </div>
    );
    expect(html).toContain('Get Started');
    expect(html).toContain('Medium');
    expect(html).toContain('width:50%');
  });

  it('renders EmptyState with title and description', () => {
    const html = renderToStaticMarkup(
      <EmptyState title="No solved problems yet" description="Start with Two Sum" />
    );
    expect(html).toContain('No solved problems yet');
    expect(html).toContain('Start with Two Sum');
  });

  it('renders LandingPage with required hero heading and CTAs', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <LandingPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toContain('Your Preparation. Your Progress. Your Next Opportunity.');
    expect(html).toContain('Get Started');
    expect(html).toContain('Explore Features');
    expect(html).toContain('Placement Readiness 72%');
    expect(html).toContain('Check your readiness in 30 seconds');
    expect(html).toContain('90+ curated problems');
    expect(html).toContain('Wissen Technology');
  });

  it('renders SettingsPage and ConfirmModal cleanly', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <SettingsPage />
              <ConfirmModal
                open={true}
                onClose={() => {}}
                onConfirm={() => {}}
                title="Delete report?"
              />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toContain('Workspace Settings');
    expect(html).toContain('Light Theme');
    expect(html).toContain('Dark Theme');
    expect(html).toContain('Delete report?');
  });

  it('renders VoiceInterviewPage and PlacementReadinessPage cleanly', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <VoiceInterviewPage />
              <PlacementReadinessPage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toContain('AI Voice Mock Interview');
    expect(html).toContain('Start Voice Interview');
    expect(html).toContain('AI Placement Readiness Engine');
  });

  it('renders CompetitiveHubPage and ContestHistoryPage cleanly', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <CompetitiveHubPage />
              <ContestHistoryPage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toContain('Competitive Programming Hub');
    expect(html).toContain('Unified Contest History');
  });

  it('renders PlacementLearningHubPage cleanly', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <PlacementLearningHubPage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toContain('Placement Learning Hub');
  });
});
