'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

import { cn } from '@/lib/cn';

type Variant = 'filled' | 'tinted' | 'plain' | 'destructive';
type Size = 'sm' | 'md';

/**
 * Press feedback is CSS `:active`, not a JS handler: it fires on pointer-down
 * with zero latency and no frame of waiting for a click event. The `.press`
 * utility carries the 100ms scale, and drops to a background change under
 * reduced motion.
 */
const base =
  'press inline-flex select-none items-center justify-center gap-2 rounded-capsule font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';

const variants: Record<Variant, string> = {
  filled: 'bg-accent text-on-accent hover:bg-accent-pressed',
  tinted: 'bg-accent/12 text-accent hover:bg-accent/20',
  plain: 'text-accent hover:bg-accent/10',
  destructive: 'bg-danger/14 text-danger hover:bg-danger/22',
};

const sizes: Record<Size, string> = {
  sm: 'min-h-11 px-4 text-subhead',
  md: 'min-h-12 px-5 text-body',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'filled', size = 'md', loading = false, icon, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={rest.type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading ? <Loader2 aria-hidden className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});
