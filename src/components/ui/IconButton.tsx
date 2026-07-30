'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required: an icon on its own never explains itself. */
  label: string;
  icon: ReactNode;
  tone?: 'default' | 'accent' | 'danger';
};

/**
 * The visual target is 34px, the hit area is 44px, and there is ~10px of
 * hysteresis padding beyond the glyph so a slightly-off tap still lands.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, tone = 'default', className, ...rest },
  ref,
) {
  const tones = {
    default: 'text-ink-secondary hover:bg-ink/8 hover:text-ink',
    accent: 'text-accent hover:bg-accent/12',
    danger: 'text-danger hover:bg-danger/14',
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'press relative inline-flex size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-capsule bg-transparent',
        'after:absolute after:left-1/2 after:top-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[""]',
        tones[tone],
        'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent',
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="[&>svg]:size-[18px]">
        {icon}
      </span>
    </button>
  );
});
