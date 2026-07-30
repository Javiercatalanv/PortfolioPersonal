'use client';

import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';

/**
 * Reserved for genuinely irreversible actions. Everything recoverable uses
 * immediate action plus undo instead, so that when this dialog does appear it
 * still carries weight.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  originRef,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  originRef?: React.RefObject<HTMLElement | null>;
}) {
  return (
    <Sheet
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      originRef={originRef}
      footer={
        <>
          <Button variant="plain" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-subhead leading-relaxed text-ink-secondary">{message}</p>
    </Sheet>
  );
}
