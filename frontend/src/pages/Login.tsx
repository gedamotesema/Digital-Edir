import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, Loader2, AlertCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Input } from '../components/UI';
import client from '../api/client';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await client.post('/auth/login', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : null;
      setError(msg || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Use the email and password for your edir admin account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <div
            className="flex gap-3 rounded-xl border border-error/20 bg-error/[0.06] px-4 py-3 text-sm text-error"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        ) : null}

        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          icon={<Mail size={20} />}
          required
          autoComplete="email"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange}
          icon={<Lock size={20} />}
          required
          autoComplete="current-password"
        />

        <Button fullWidth type="submit" className="mt-2 h-[52px] text-base" disabled={loading}>
          {loading ? (
            <Loader2 size={22} className="animate-spin" aria-hidden />
          ) : (
            <>
              Sign in
              <LogIn size={20} className="opacity-90" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-text-muted">
        New edir?{' '}
        <Link
          to="/register"
          className="font-semibold text-primary underline-offset-2 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
