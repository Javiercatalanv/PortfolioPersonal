'use client';

import { useRef } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CV_URL, formatBytes, useCv } from '@/hooks/useCv';
import { useToast } from '@/state/ToastProvider';

/**
 * CV attachment. The file is uploaded to the server, validated as a real PDF, and
 * served back from a stable URL — so the link on the page keeps working when the
 * file is replaced, and nothing has to be committed by hand.
 */
export function CvManager() {
  const { meta, loading, busy, upload, remove } = useCv();
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = () => inputRef.current?.click();

  const onFile = async (file: File) => {
    const result = await upload(file);
    notify(result.ok ? 'CV uploaded.' : (result.error ?? 'Upload failed.'), {
      tone: result.ok ? 'success' : 'error',
    });
  };

  const onRemove = async () => {
    const result = await remove();
    notify(result.ok ? 'CV removed.' : (result.error ?? 'Could not remove.'), {
      tone: result.ok ? 'success' : 'error',
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {loading ? (
        <p className="text-subhead text-ink-secondary">Checking…</p>
      ) : meta.present ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-md bg-ink/[0.05] p-3.5">
            <FileText aria-hidden className="size-6 shrink-0 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-subhead font-medium text-ink">{meta.filename}</p>
              <p className="text-caption text-ink-tertiary">
                {meta.size ? formatBytes(meta.size) : null}
                {meta.updatedAt ? ` · uploaded ${new Date(meta.updatedAt).toLocaleDateString()}` : null}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="tinted"
              size="sm"
              icon={<FileText className="size-4" />}
              onClick={() => window.open(CV_URL, '_blank', 'noopener')}
            >
              Preview
            </Button>
            <Button variant="tinted" size="sm" icon={<Upload className="size-4" />} loading={busy} onClick={pick}>
              Replace
            </Button>
            <Button
              variant="destructive"
              size="sm"
              icon={<Trash2 className="size-4" />}
              loading={busy}
              onClick={() => void onRemove()}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No CV attached"
          description="Upload a PDF up to 8 MB. It appears as a CV button in the hero and a link in the contact section, and disappears from both if you remove it."
          action={
            <Button variant="filled" size="sm" icon={<Upload className="size-4" />} loading={busy} onClick={pick}>
              Choose PDF
            </Button>
          }
        />
      )}

      <p className="text-caption leading-relaxed text-ink-tertiary">
        Served from <code className="font-mono">{CV_URL}</code>, so the link never breaks when you replace the file.
        You can also skip the upload entirely: drop a PDF in <code className="font-mono">public/</code> and point
        <code className="font-mono"> identity.resumeUrl</code> at it.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onFile(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
