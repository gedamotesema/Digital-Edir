import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, hsl(158, 40%, 88%) 0%, transparent 42%),
            radial-gradient(circle at 80% 10%, hsl(42, 48%, 90%) 0%, transparent 40%),
            radial-gradient(circle at 50% 90%, hsl(158, 28%, 90%) 0%, transparent 45%)`,
        }}
      />

      <header className="relative z-20 container-app mb-8 flex items-center justify-between">
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-xl py-1 transition-opacity hover:opacity-90"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl premium-gradient text-lg font-headline font-bold italic text-white shadow-md shadow-primary/25">
            E
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-headline text-lg font-bold tracking-tight text-text-main">Edir</span>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-text-muted">
              Community fund
            </span>
          </div>
        </Link>
        <div className="hidden items-center gap-2 text-sm text-text-muted sm:flex">
          <Sparkles className="h-4 w-4 text-primary/70" aria-hidden />
          <span>Trusted by community groups</span>
        </div>
      </header>

      <main className="relative z-10 container-app">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 lg:grid-cols-[1.05fr_minmax(0,420px)] lg:gap-16 xl:gap-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="hidden flex-col justify-center lg:flex"
          >
            <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Digital edir management
            </p>
            <h1 className="mb-5 max-w-xl font-headline text-4xl font-bold leading-[1.12] text-text-main xl:text-[2.75rem]">
              Run contributions, members, and support—{' '}
              <span className="text-gradient">with clarity.</span>
            </h1>
            <p className="mb-10 max-w-md text-base text-text-muted">
              One calm dashboard for monthly fees, funeral cases, and transparency. Built for treasurers
              and admins who need fewer spreadsheets and more trust.
            </p>
            <div className="relative overflow-hidden rounded-3xl border border-surface-border bg-hero-card p-8 shadow-card">
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
              <div className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-primary/8 blur-3xl" />
              <ul className="relative space-y-4 text-sm text-text-muted">
                {[
                  'Role-based access and secure sign-in',
                  'Contribution tracking with clear ETB totals',
                  'Funeral case workflow your community expects',
                ].map((line) => (
                  <li key={line} className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span className="leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="mx-auto flex w-full max-w-md flex-col justify-center lg:mx-0 lg:max-w-none"
          >
            <div className="glass rounded-3xl border border-white/70 p-8 shadow-lg sm:p-10">
              {(title || subtitle) && (
                <div className="mb-8 space-y-2 border-b border-surface-border/70 pb-8">
                  {title && (
                    <h2 className="font-headline text-2xl font-bold tracking-tight text-text-main sm:text-[1.65rem]">
                      {title}
                    </h2>
                  )}
                  {subtitle && <p className="text-[15px] leading-relaxed text-text-muted">{subtitle}</p>}
                </div>
              )}
              {children}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
