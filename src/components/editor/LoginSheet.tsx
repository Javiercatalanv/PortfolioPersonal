'use client';

import { useEffect, useState } from 'react';
import { LogIn } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { useSession } from '@/state/SessionProvider';
import { useToast } from '@/state/ToastProvider';

/**
 * Sign-in for the Studio. One password, checked on the server; the browser never
 * holds it and never receives anything it could replay beyond the signed cookie.
 */
export function LoginSheet({
  open,
  onClose,
  originRef,
}: {
  open: boolean;
  onClose: () => void;
  originRef?: React.RefObject<HTMLElement | null>;
}) {
  const { signIn } = useSession();
  const { notify } = useToast();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setPassword('');
      setError('');
    }
  }, [open]);

  const submit = async () => {
    if (password.trim() === '') {
      setError('Enter your password.');
      return;
    }

    setBusy(true);
    const result = await signIn(password);
    setBusy(false);

    if (result.ok) {
      setPassword('');
      onClose();
      notify('Signed in. Edit mode is available.');
    } else {
      setError(result.error ?? 'Could not sign in.');
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      size="sm"
      originRef={originRef}
      title="Sign in to edit"
      description="Only you can change this site. Everyone else sees it read-only."
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} icon={<LogIn className="size-4" />} onClick={() => void submit()}>
            Sign in
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-2 pt-1">
        <label htmlFor="studio-password" className="text-footnote font-medium text-ink">
          Password
        </label>
        <input
          id="studio-password"
          type="password"
          value={password}
          autoComplete="current-password"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'studio-password-error' : undefined}
          onChange={(event) => {
            setPassword(event.target.value);
            setError('');
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void submit();
          }}
          className="w-full rounded-md bg-ink/[0.06] px-3.5 py-3 text-body text-ink outline-none focus:bg-ink/[0.1]"
        />
        {error ? (
          <p id="studio-password-error" role="alert" className="text-caption font-medium text-danger">
            {error}
          </p>
        ) : null}
        <p className="text-caption text-ink-tertiary">
          Set in the STUDIO_PASSWORD environment variable.
        </p>
      </div>
    </Sheet>
  );
}
