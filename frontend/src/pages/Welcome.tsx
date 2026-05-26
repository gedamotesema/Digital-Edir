import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, UserPlus, Shield, ArrowRight } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Button } from '../components/UI';

const Welcome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AuthLayout
      title="Welcome"
      subtitle="Sign in to your existing edir or create a new one to manage contributions and support in one place."
    >
      <div className="flex flex-col gap-5">
        <Button fullWidth onClick={() => navigate('/register')} className="h-[52px] justify-between px-5 text-base">
          <span className="flex items-center gap-2">
            <UserPlus size={20} strokeWidth={2} />
            Create new edir
          </span>
          <ArrowRight size={18} className="opacity-80" />
        </Button>

        <div className="relative flex items-center gap-4 py-1">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-border to-transparent" />
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-text-muted">
            or
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-border to-transparent" />
        </div>

        <Button
          variant="outline"
          fullWidth
          onClick={() => navigate('/login')}
          className="h-[52px] justify-between px-5 text-base"
        >
          <span className="flex items-center gap-2">
            <LogIn size={20} strokeWidth={2} />
            Sign in
          </span>
          <ArrowRight size={18} className="opacity-60" />
        </Button>
      </div>

      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-surface-border/80 bg-primary-soft/40 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface shadow-sm ring-1 ring-surface-border">
          <Shield className="h-4 w-4 text-primary" aria-hidden />
        </div>
        <p className="text-sm leading-relaxed text-text-muted">
          Your data stays with your organization. By continuing you agree to our{' '}
          <Link to="/" className="font-semibold text-primary underline-offset-2 hover:underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/" className="font-semibold text-primary underline-offset-2 hover:underline">
            Privacy
          </Link>
          .
        </p>
      </div>
    </AuthLayout>
  );
};

export default Welcome;
