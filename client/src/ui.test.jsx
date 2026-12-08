import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Button } from './components/ui/Button';
import { DifficultyBadge } from './components/ui/Badge';
import { ProgressBar } from './components/ui/ProgressBar';
import { EmptyState } from './components/ui/EmptyState';
import { LandingPage } from './pages/LandingPage';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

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
    expect(html).toContain('Wissen Technology');
  });
});
