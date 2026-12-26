import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Button } from './components/ui/Button';
import { DifficultyBadge } from './components/ui/Badge';
import { Logo } from './components/ui/Logo';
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
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import {
  dedupeSkills,
  isValidGithubUrl,
  isValidLinkedinUrl,
  validateProfileForm,
} from './utils/profileValidation';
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
    expect(html).toContain('Answer 6 quick questions');
    expect(html).toContain('150+ curated problems');
    expect(html).toContain('Google');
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

  it('renders dual-theme Logo marks and preserves stored dark theme preference', () => {
    globalThis.localStorage.setItem('code2hire_theme', 'dark');
    const html = renderToStaticMarkup(
      <ThemeProvider>
        <Logo showTagline />
        <Logo iconOnly size="sm" />
      </ThemeProvider>
    );
    expect(html).toContain('dark:hidden');
    expect(html).toContain('hidden dark:block');
    expect(html).toContain('#0A192F');
    expect(html).toContain('#2563EB');
    expect(html).toContain('Prepare');
    expect(globalThis.localStorage.getItem('code2hire_theme')).toBe('dark');
    globalThis.localStorage.removeItem('code2hire_theme');
  });

  it('validates Profile URLs, deduplicates skills case-insensitively, and renders ProfilePage', () => {
    expect(dedupeSkills(['Java', 'java', 'React', 'REACT'])).toEqual(['Java', 'React']);
    expect(isValidGithubUrl('github.com/shitanshu-shekhar')).toEqual({
      ok: true,
      normalized: 'https://github.com/shitanshu-shekhar',
    });
    expect(isValidGithubUrl('https://gitlab.com/user').ok).toBe(false);
    expect(isValidLinkedinUrl('linkedin.com/in/shitanshu-dev')).toEqual({
      ok: true,
      normalized: 'https://linkedin.com/in/shitanshu-dev',
    });
    expect(isValidLinkedinUrl('https://linkedin.com/').ok).toBe(false);

    const validated = validateProfileForm({
      name: '  Rohan Sharma ',
      college: 'NIT Trichy',
      degree: 'B.Tech CSE',
      graduationYear: '2026',
      targetRole: 'Software Engineer',
      technicalSkills: ['Java', 'java', 'MongoDB'],
      githubUrl: 'github.com/rohan-sharma',
      linkedinUrl: 'https://www.linkedin.com/in/rohan-sharma',
      avatarUrl: '',
    });
    expect(validated.valid).toBe(true);
    expect(validated.payload.technicalSkills).toEqual(['Java', 'MongoDB']);
    expect(validated.payload.githubUrl).toBe('https://github.com/rohan-sharma');

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <ProfilePage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(html).toBeTruthy();
  });

  it('renders split-screen LoginPage and RegisterPage cleanly', () => {
    const loginHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <LoginPage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(loginHtml).toContain('Your Placement Journey Starts Here.');
    expect(loginHtml).toContain('Welcome Back!');
    expect(loginHtml).toContain('Sign In');
    expect(loginHtml).toContain('Create an account');

    const registerHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <RegisterPage />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(registerHtml).toContain('Your Placement Journey Starts Here.');
    expect(registerHtml).toContain('Create Your Account');
    expect(registerHtml).toContain('Confirm Password');
    expect(registerHtml).toContain('Create Account');
  });
});
