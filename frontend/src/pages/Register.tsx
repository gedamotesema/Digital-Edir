import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, MapPin, Phone, Mail, Lock, ArrowRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Input } from '../components/UI';
import client from '../api/client';

const Register: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    edirName: '',
    location: '',
    contact: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (step === 1 && (!formData.edirName || !formData.location)) {
      setError('Please enter edir name and location');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await client.post('/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : null;
      setError(msg || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={step === 1 ? 'Organization' : step === 2 ? 'Your Details' : 'Admin account'}
      subtitle={
        step === 1
          ? 'Name and location help members recognize your edir.'
          : step === 2
          ? 'Enter your personal information.'
          : 'Create your admin login credentials.'
      }
    >
      <div className="mb-6 flex gap-2" aria-hidden>
        <div
          className={`h-1 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-primary' : 'bg-surface-border'}`}
        />
        <div
          className={`h-1 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-primary' : 'bg-surface-border'}`}
        />
        <div
          className={`h-1 flex-1 rounded-full transition-colors ${step >= 3 ? 'bg-primary' : 'bg-surface-border'}`}
        />
      </div>
      <p className="mb-6 text-xs font-semibold uppercase tracking-wider text-text-muted">
        Step {step} of 3
      </p>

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

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <Input
                label="Edir name"
                name="edirName"
                placeholder="e.g. Unity Community Edir"
                value={formData.edirName}
                onChange={handleChange}
                icon={<Building2 size={20} />}
                required
              />
              <Input
                label="Location"
                name="location"
                placeholder="City, neighborhood"
                value={formData.location}
                onChange={handleChange}
                icon={<MapPin size={20} />}
                required
              />
              <Input
                label="Primary contact (optional)"
                name="contact"
                placeholder="Phone or email"
                value={formData.contact}
                onChange={handleChange}
                icon={<Phone size={20} />}
              />

              <Button fullWidth onClick={handleNext} type="button" className="mt-2 h-[52px] text-base">
                Continue
                <ArrowRight size={20} className="opacity-90" />
              </Button>
            </motion.div>
          ) : step === 2 ? (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <Input
                label="First Name"
                name="firstName"
                placeholder="Your first name"
                value={formData.firstName}
                onChange={handleChange}
                icon={<Mail size={20} />}
                required
              />
              <Input
                label="Last Name"
                name="lastName"
                placeholder="Your last name"
                value={formData.lastName}
                onChange={handleChange}
                icon={<Mail size={20} />}
                required
              />

              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={handleBack} type="button" className="h-[52px] flex-1">
                  <ArrowLeft size={20} />
                  Back
                </Button>
                <Button fullWidth onClick={() => setStep(3)} type="button" className="h-[52px] flex-[1.6] text-base">
                  Continue
                  <ArrowRight size={20} className="opacity-90" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <Input
                label="Admin email"
                name="email"
                type="email"
                placeholder="admin@example.com"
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
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                icon={<Lock size={20} />}
                required
                autoComplete="new-password"
                minLength={6}
              />

              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={() => setStep(2)} type="button" className="h-[52px] flex-1">
                  <ArrowLeft size={20} />
                  Back
                </Button>
                <Button fullWidth type="submit" className="h-[52px] flex-[1.6] text-base" disabled={loading}>
                  {loading ? (
                    <Loader2 size={22} className="animate-spin" aria-hidden />
                  ) : (
                    <>
                      Create edir
                      <ArrowRight size={20} className="opacity-90" />
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <p className="mt-8 text-center text-sm text-text-muted">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-primary underline-offset-2 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
