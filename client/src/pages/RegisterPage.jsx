import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: searchParams.get('name') || '',
    email: searchParams.get('email') || '',
    password: '',
    college: '',
    degree: 'B.Tech Computer Science',
    graduationYear: '2026',
    targetRole: searchParams.get('role') || 'Software Engineer',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...form,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please review your details.');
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

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-6 animate-page-enter">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Create your student account
            </h1>
            <p className="text-xs text-ink-secondary">
              Every account starts with a clean workspace and private progress tracking.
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
                label="Full name"
                name="name"
                required
                placeholder="Shitanshu Shekhar"
                value={form.name}
                onChange={handleChange('name')}
              />

              <Input
                label="Email address"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange('email')}
              />

              <Input
                label="Password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                hint="Minimum 8 characters"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange('password')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="College / University"
                  name="college"
                  placeholder="Optional"
                  value={form.college}
                  onChange={handleChange('college')}
                />
                <Input
                  label="Graduation year"
                  name="graduationYear"
                  type="number"
                  min={2000}
                  max={2035}
                  value={form.graduationYear}
                  onChange={handleChange('graduationYear')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Degree"
                  name="degree"
                  placeholder="B.Tech CSE"
                  value={form.degree}
                  onChange={handleChange('degree')}
                />
                <Input
                  label="Target role"
                  name="targetRole"
                  placeholder="Software Engineer"
                  value={form.targetRole}
                  onChange={handleChange('targetRole')}
                />
              </div>

              <Button type="submit" variant="brand" loading={submitting} className="w-full rounded-lg">
                Create account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-ink-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
