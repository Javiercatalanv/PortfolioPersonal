import { CircleCheck, CircleDashed, CirclePause } from 'lucide-react';

import type { EducationItem } from '@/content/types';
import { cn } from '@/lib/cn';

const config: Record<
  EducationItem['status'],
  { label: string; className: string; Icon: typeof CircleCheck }
> = {
  completed: { label: 'Completed', className: 'bg-ink/8 text-ink-secondary', Icon: CircleCheck },
  'in-progress': { label: 'In progress', className: 'bg-accent/14 text-accent', Icon: CircleDashed },
  paused: { label: 'Paused', className: 'bg-ink/8 text-ink-secondary', Icon: CirclePause },
};

/** Status carries an icon and a word, so colour is never the only signal. */
export function StatusBadge({ status }: { status: EducationItem['status'] }) {
  const { label, className, Icon } = config[status] ?? config.completed;
  return (
    <p className={cn('inline-flex w-fit items-center gap-1.5 rounded-capsule px-2 py-1 text-caption font-medium', className)}>
      <Icon aria-hidden className="size-3.5" />
      {label}
    </p>
  );
}
