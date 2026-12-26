import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';
import { PasswordInput } from '../components/auth/PasswordInput';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', colorClass: 'bg-[#E2E8F0] dark:bg-[#303136]', textClass: 'text-[#64748B]' };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return {
      score: 1,
      label: 'Weak',
      colorClass: 'bg-[#EF4444]',
      textClass: 'text-[#DC2626] dark:text-[#F87171]',
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: 'Fair',
      colorClass: 'bg-[#EAB308]',
      textClass: 'text-[#B45309] dark:text-[#FACC15]',
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: 'Good',
      colorClass: 'bg-[#2563EB] dark:bg-[#A1A1AA]',
      textClass: 'text-[#2563EB] dark:text-[#D4D4D8]',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    colorClass: 'bg-[#22C55E]',
    textClass: 'text-[#16A34A] dark:text-[#4ADE80]',
  };
}

export function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: searchParams.get('name') || '',
    email: searchParams.get('email') || '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const passwordsMatch =
    Boolean(form.confirmPassword) && form.password === form.confirmPassword;
  const passwordsMismatch =
    Boolean(form.confirmPassword) && form.password !== form.confirmPassword;

  const handleFieldChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (error) setError('');
  };

  const validate = () => {
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (!name) {
      errors.name = 'Full name is required.';
    } else if (name.length < 2 || name.length > 80) {
      errors.name = 'Full name must be between 2 and 80 characters.';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_RE.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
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
      const prefilledRole = (searchParams.get('role') || '').trim();
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(prefilledRole ? { targetRole: prefilledRole } : {}),
      });
      setSuccessMsg('Account created! Preparing your workspace...');
      notify('Account created successfully.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = err.message || 'Registration failed. Please review your details.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#172033] dark:text-[#F5F5F5]">
            Create Your Account
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A1AA]">
            Start preparing for your next opportunity.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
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
              htmlFor="register-name"
              className="block text-xs font-medium text-[#172033] dark:text-[#F5F5F5]"
            >
              Full Name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleFieldChange('name')}
              className={`w-full h-10 px-3 text-sm bg-[#F8FAFC] dark:bg-[#202124] text-[#172033] dark:text-[#F5F5F5] border border-[#E2E8F0] dark:border-[#303136] rounded-lg placeholder:text-[#64748B] dark:placeholder:text-[#71717A] hover:border-[#CBD5E1] dark:hover:border-[#3F4147] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#E5E5E5] focus:ring-2 focus:ring-[#2563EB]/15 dark:focus:ring-[#E5E5E5]/15 transition-all duration-150 ${
                fieldErrors.name
                  ? 'border-[#DC2626] dark:border-[#EF4444] focus:border-[#DC2626] dark:focus:border-[#EF4444]'
                  : ''
              }`}
            />
            {fieldErrors.name && (
              <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{fieldErrors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-xs font-medium text-[#172033] dark:text-[#F5F5F5]"
            >
              Email Address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={form.email}
              onChange={handleFieldChange('email')}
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

          <div className="space-y-2">
            <PasswordInput
              id="register-password"
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={form.password}
              error={fieldErrors.password}
              onChange={handleFieldChange('password')}
            />

            {/* Animated Password Strength Indicator */}
            {form.password && (
              <div className="space-y-1.5" aria-live="polite">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        strength.score >= step
                          ? strength.colorClass
                          : 'bg-[#E2E8F0] dark:bg-[#303136]'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#64748B] dark:text-[#A1A1AA]">
                    Use 8+ chars with upper, lower &amp; numbers
                  </span>
                  <span className={`font-semibold ${strength.textClass}`}>
                    {strength.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <PasswordInput
              id="register-confirm-password"
              label="Confirm Password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              error={
                fieldErrors.confirmPassword ||
                (passwordsMismatch ? 'Passwords do not match.' : '')
              }
              onChange={handleFieldChange('confirmPassword')}
            />
            {passwordsMatch && !fieldErrors.confirmPassword && (
              <p className="text-[11px] text-[#16A34A] dark:text-[#4ADE80] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Passwords match
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="brand"
            size="lg"
            loading={submitting}
            className="w-full h-10 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white dark:bg-[#E5E5E5] dark:hover:bg-[#FFFFFF] dark:text-[#101112]"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-[#64748B] dark:text-[#A1A1AA]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2563EB] dark:text-[#F5F5F5] hover:underline underline-offset-4"
          >
            Sign In
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
