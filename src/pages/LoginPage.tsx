import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

interface LoginErrors {
  email?: string;
  password?: string;
}

const WORKSPACE_PATHS = ['/new-brief', '/analysis', '/brief'];

function workspaceDestination(state: unknown): string {
  const from = (state as { from?: string } | null)?.from;
  return from && WORKSPACE_PATHS.includes(from) ? from : '/new-brief';
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = workspaceDestination(location.state);
  const { user, loginDemo, hasRegisteredEmail } = useApp();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | undefined>();
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(destination, { replace: true });
    }
  }, [user, destination, navigate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: LoginErrors = {};
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password.trim()) {
      next.password = 'Please enter your password.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const result = loginDemo(email, password);
      if (!result.ok) {
        setSubmitting(false);
        setErrors({ password: result.message });
        return;
      }
      showToast('Signed in to BriefReady (frontend demo).', 'success');
      navigate(destination);
    }, 260);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = resetEmail.trim();
    if (!trimmed) {
      setResetError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setResetError('Please enter a valid email address.');
      return;
    }
    if (!hasRegisteredEmail(trimmed)) {
      setResetError('No account found for this email.');
      return;
    }
    setResetError(undefined);
    setResetSent(true);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to open your BriefReady workspace and start analysing client requests."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#171717]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setResetError(undefined);
                setResetSent(false);
                setForgotOpen(true);
              }}
              className="text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 ${
                errors.password
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#E5E5E5] hover:border-[#D4D4D4] focus:border-[#DC2626]'
              }`}
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#737373] hover:text-[#0A0A0A] cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-[#DC2626]">{errors.password}</p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Login'}
            {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </div>
      </form>

      <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] px-4 py-3 text-xs leading-relaxed text-[#525252]">
        Frontend demo: log in with an email and password registered in this browser.
        No authentication provider is connected.
      </div>

      <p className="mt-6 text-center text-sm text-[#525252]">
        Don’t have an account?{' '}
        <Link
          to="/signup"
          state={location.state}
          className="font-semibold text-[#DC2626] hover:text-[#B91C1C]"
        >
          Create an account
        </Link>
      </p>

      <Modal
        open={forgotOpen}
        title="Reset your password"
        description="Enter your email address to preview the password reset flow."
        onClose={() => setForgotOpen(false)}
      >
        {resetSent ? (
          <div className="text-center py-2">
            <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-[#0A0A0A]">
              Reset preview recorded for {resetEmail}
            </p>
            <p className="mt-1 text-xs text-[#525252]">
              No email is sent in frontend-only mode.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-5"
              onClick={() => setForgotOpen(false)}
            >
              Back to Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <Input
              id="reset-email"
              label="Email address"
              type="email"
              required
              placeholder="you@studio.com"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value);
                if (resetError) setResetError(undefined);
              }}
              error={resetError}
            />
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Send reset link
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AuthLayout>
  );
};
