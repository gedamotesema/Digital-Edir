import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

/** --- BUTTON --- */
interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'inline-flex flex-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45';
  const variants = {
    primary:
      'premium-gradient text-white shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/25 hover:brightness-[1.03]',
    secondary: 'bg-surface text-primary shadow-sm ring-1 ring-surface-border hover:bg-primary-soft/80',
    outline:
      'bg-transparent text-primary ring-2 ring-primary/25 hover:bg-primary-soft/60 hover:ring-primary/35',
    ghost: 'bg-transparent text-primary shadow-none hover:bg-primary-soft/50',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

/** --- INPUT --- */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, icon, error, className = '', ...props }) => {
  const err = Boolean(error);
  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label className="ml-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
          {label}
        </label>
      )}
      <div className="group relative">
        {icon && (
          <div
            className={`pointer-events-none absolute inset-y-0 left-3.5 flex items-center transition-colors ${
              err ? 'text-error' : 'text-text-muted group-focus-within:text-primary'
            }`}
          >
            {icon}
          </div>
        )}
        <input
          className={`h-[52px] w-full rounded-xl border bg-surface/90 text-[15px] text-text-main shadow-sm transition-all placeholder:text-text-muted/45 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
            icon ? 'pl-11 pr-4' : 'px-4'
          } ${
            err
              ? 'border-error/50 ring-2 ring-error/15 focus:border-error/60 focus:ring-error/20'
              : 'border-surface-border focus:border-primary/35 focus:ring-primary/15'
          } ${className}`}
          {...props}
        />
      </div>
      {error ? <p className="ml-0.5 text-xs font-medium text-error">{error}</p> : null}
    </div>
  );
};

/** --- CARD --- */
interface CardProps {
  children: React.ReactNode;
  className?: string;
  isGlass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', isGlass = false }) => {
  return (
    <div
      className={`rounded-2xl border border-surface-border/80 p-6 shadow-card transition-shadow duration-300 hover:shadow-lg ${
        isGlass ? 'glass' : 'bg-surface'
      } ${className}`}
    >
      {children}
    </div>
  );
};
