import type { ReactNode } from 'react';

/** An empty screen is an invitation to act, not a blank space. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-ink/[0.04] px-6 py-10 text-center">
      <p className="text-callout font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-prose text-subhead text-ink-secondary">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
