import { cn } from '@/lib/cn';

export function Tag({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'accent' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-capsule px-2.5 py-1 text-caption font-medium',
        tone === 'accent' ? 'bg-accent/14 text-accent' : 'bg-ink/8 text-ink-secondary',
      )}
    >
      {children}
    </span>
  );
}
