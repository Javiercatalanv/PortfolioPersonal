'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileText, LogIn, LogOut, PenLine, RotateCcw, SlidersHorizontal, Upload } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { usePreferences } from '@/hooks/usePreferences';
import { cn } from '@/lib/cn';
import { crossFade, springSheet } from '@/lib/motion';
import { downloadContent } from '@/lib/storage';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';
import { useSession } from '@/state/SessionProvider';
import { useToast } from '@/state/ToastProvider';
import { ConfirmDialog } from './ConfirmDialog';
import { LoginSheet } from './LoginSheet';
import { SaveStatus } from './SaveStatus';
import { StudioPanel } from './StudioPanel';

/**
 * Studio controls: a translucent capsule docked bottom-right, collapsed until
 * asked for. The expanded tray grows out of the capsule rather than appearing
 * elsewhere, and collapses back into it — one path in, the same path out.
 *
 * Edits stay in this browser, so the toolbar needs no server-side auth. Set
 * NEXT_PUBLIC_STUDIO_KEY to put a passphrase in front of it, or drop
 * <StudioToolbar /> from the layout to ship a read-only build.
 */
export function StudioToolbar() {
  const { editing, needsSignIn, toggle, disable } = useEditMode();
  const { ready, configured, authenticated, signOut } = useSession();
  const { content, resetContent, importContent } = useContent();
  const { notify } = useToast();
  const { reducedMotion } = usePreferences();

  const [expanded, setExpanded] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const capsuleRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);

  // Nothing is offered until the session state is known, and nothing at all when
  // the deployment has no password configured — a visitor should not see controls
  // that could never work for them.
  if (!ready || !configured) return null;

  const onToggleEditing = () => {
    if (!authenticated) {
      setLoginOpen(true);
      return;
    }
    toggle();
    notify(editing ? 'Edit mode off.' : 'Edit mode on. Controls appear beside each item.');
  };

  const onSignOut = async () => {
    await signOut();
    disable();
    setPanelOpen(false);
    setExpanded(false);
    notify('Signed out.');
  };

  const onImport = async (file: File) => {
    const result = importContent(await file.text());
    notify(result.message, { tone: result.ok ? 'success' : 'error' });
  };

  return (
    <>
      <div className="fixed bottom-safe-b right-safe-r z-toolbar flex flex-col items-end gap-2 print:hidden">
        <AnimatePresence>
          {expanded ? (
            <motion.div
              role="group"
              aria-label="Studio"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94, filter: 'blur(8px)' }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96, filter: 'blur(6px)' }}
              transition={reducedMotion ? crossFade : springSheet}
              style={{ transformOrigin: 'bottom right' }}
              className="material w-[15.5rem] rounded-lg p-2 shadow-raised"
            >
              <p className="on-material px-2 pb-1.5 pt-1 text-caption uppercase tracking-[0.08em] text-ink-tertiary">
                Studio
              </p>

              <div className="flex flex-col gap-1">
                <TrayButton
                  icon={<PenLine className="size-[18px]" />}
                  label={authenticated ? (editing ? 'Editing — tap to stop' : 'Edit mode') : 'Sign in to edit'}
                  active={editing}
                  onClick={onToggleEditing}
                  pressed={editing}
                />
                <TrayButton
                  icon={<SlidersHorizontal className="size-[18px]" />}
                  label="Manage content"
                  disabled={!authenticated}
                  onClick={() => setPanelOpen(true)}
                />
                <TrayButton
                  icon={<FileText className="size-[18px]" />}
                  label="CV attachment"
                  disabled={!authenticated}
                  onClick={() => setPanelOpen(true)}
                />
                <TrayButton
                  icon={<Download className="size-[18px]" />}
                  label="Export JSON"
                  onClick={() => {
                    downloadContent(content);
                    notify('content.json downloaded as a backup.');
                  }}
                />
                <TrayButton
                  icon={<Upload className="size-[18px]" />}
                  label="Import JSON"
                  disabled={!authenticated}
                  onClick={() => fileRef.current?.click()}
                />
                <TrayButton
                  ref={resetRef}
                  icon={<RotateCcw className="size-[18px]" />}
                  label="Revert to repository content"
                  tone="danger"
                  disabled={!authenticated}
                  onClick={() => setResetOpen(true)}
                />
                <TrayButton
                  icon={authenticated ? <LogOut className="size-[18px]" /> : <LogIn className="size-[18px]" />}
                  label={authenticated ? 'Sign out' : 'Sign in'}
                  onClick={() => (authenticated ? void onSignOut() : setLoginOpen(true))}
                />
              </div>

              <div className="flex flex-col gap-1.5 px-2 pb-1 pt-2.5">
                <SaveStatus />
                <p className="text-caption leading-relaxed text-ink-tertiary">
                  {authenticated
                    ? 'Changes save automatically to the server.'
                    : 'Sign in to edit. Visitors see the site read-only.'}{' '}
                  <kbd className="font-mono">Ctrl/Cmd</kbd> + <kbd className="font-mono">Shift</kbd> +{' '}
                  <kbd className="font-mono">E</kbd> toggles editing.
                </p>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void onImport(file);
                  event.target.value = '';
                }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <button
          ref={capsuleRef}
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className={cn(
            'press flex min-h-12 cursor-pointer items-center gap-2 rounded-capsule px-4 text-subhead font-medium shadow-raised',
            editing ? 'bg-accent text-on-accent' : 'material on-material',
          )}
        >
          <SlidersHorizontal aria-hidden className="size-[18px]" />
          {editing ? 'Editing' : 'Studio'}
        </button>
      </div>

      <StudioPanel open={panelOpen} onClose={() => setPanelOpen(false)} />

      {/* The one irreversible action in the app, so the one that gets a dialog. */}
      <ConfirmDialog
        open={resetOpen}
        originRef={resetRef}
        title="Discard local changes?"
        message="The saved content is replaced by what is committed in src/content/defaults.ts, and that replacement is saved to the server. Export a copy first if you might want it back."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetContent();
          setResetOpen(false);
          notify('Reverted to the repository content.');
        }}
      />

      <LoginSheet open={loginOpen} onClose={() => setLoginOpen(false)} originRef={capsuleRef} />
    </>
  );
}

const TrayButton = function TrayButton({
  ref,
  icon,
  label,
  onClick,
  active,
  pressed,
  tone = 'default',
  disabled,
}: {
  ref?: React.Ref<HTMLButtonElement>;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  pressed?: boolean;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={cn(
        'press flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-subhead',
        active && 'bg-accent text-on-accent',
        !active && tone === 'danger' && 'text-danger hover:bg-danger/12',
        !active && tone === 'default' && 'text-ink hover:bg-ink/8',
        'disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent',
      )}
    >
      <span aria-hidden className="shrink-0">
        {icon}
      </span>
      {label}
    </button>
  );
};
