import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';
import { PasswordInput } from '../components/auth/PasswordInput';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    const email = form.email.trim();
    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_RE.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccessMsg('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      setSuccessMsg(`Welcome back, ${user?.name?.split(' ')[0] || 'Candidate'}!`);
      notify('Signed in successfully.');
      navigate(from, { replace: true });
    } catch (err) {
      const message = err.message || 'Unable to sign in. Please check your credentials.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#172033] dark:text-[#F5F5F5]">
            Welcome Back!
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA]">
            Continue your journey towards your dream placement.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-error-border bg-error-subtle text-xs text-error-ink flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3 rounded-lg border border-success-border bg-success-subtle text-xs text-success-ink flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-[#172033] dark:text-[#F5F5F5]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={form.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                if (error) setError('');
              }}
              className={`w-full h-10 px-3 text-sm bg-[#F8FAFC] dark:bg-[#202124] text-[#172033] dark:text-[#F5F5F5] border border-[#E2E8F0] dark:border-[#303136] rounded-lg placeholder:text-[#64748B] dark:placeholder:text-[#71717A] hover:border-[#CBD5E1] dark:hover:border-[#3F4147] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#E5E5E5] focus:ring-2 focus:ring-[#2563EB]/15 dark:focus:ring-[#E5E5E5]/15 transition-all duration-150 ${
                fieldErrors.email
                  ? 'border-[#DC2626] dark:border-[#EF4444] focus:border-[#DC2626] dark:focus:border-[#EF4444]'
                  : ''
              }`}
            />
            {fieldErrors.email && (
              <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{fieldErrors.email}</p>
            )}
          </div>

          <PasswordInput
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            error={fieldErrors.password}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, password: e.target.value }));
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              if (error) setError('');
            }}
          />

          <Button
            type="submit"
            variant="brand"
            size="lg"
            loading={submitting}
            className="w-full h-10 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white dark:bg-[#E5E5E5] dark:hover:bg-[#FFFFFF] dark:text-[#101112]"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-[#64748B] dark:text-[#A1A1AA]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#2563EB] dark:text-[#F5F5F5] hover:underline underline-offset-4"
          >
            Create an account
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
