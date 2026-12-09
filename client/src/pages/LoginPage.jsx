import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#F4F6FF] to-white dark:from-[#121628] dark:to-[#0f1117]">
      <header className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-border bg-surface/90 backdrop-blur-md">
        <Link to="/">
          <Logo size="sm" />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm space-y-6 animate-page-enter">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-ink">Sign in to Code2Hire</h1>
            <p className="text-xs text-ink-secondary">
              Access your personal DSA tracker, resume reports, and mock interviews.
            </p>
          </div>

          <Card className="shadow-sm rounded-2xl p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <Input
                label="Email address"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />

              <Input
                label="Password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              />

              <Button type="submit" variant="brand" loading={submitting} className="w-full rounded-lg">
                Sign in
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-ink-secondary">
            New to Code2Hire?{' '}
            <Link to="/register" className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline underline-offset-4">
              Create a student account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
