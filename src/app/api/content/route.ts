import { NextResponse, type NextRequest } from 'next/server';

import { defaultContent } from '@/content/defaults';
import { CONTENT_VERSION, type StoredContent } from '@/content/types';
import { hasSession } from '@/lib/auth';
import { MAX_CONTENT_BYTES, parseContent } from '@/lib/content-guard';
import { store } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * The site's content, read publicly and written only with a session.
 *
 * GET falls back to the committed defaults when nothing has been saved yet, so a
 * fresh clone renders correctly before the first edit.
 */
export async function GET() {
  let content = defaultContent;
  let updatedAt = new Date(0).toISOString();

  try {
    const saved = await store().readContent();
    if (saved) {
      content = saved;
      updatedAt = new Date().toISOString();
    }
  } catch (error) {
    // A broken store must not take the page down: fall back to defaults.
    console.error('Content store read failed:', error);
  }

  const payload: StoredContent = { version: CONTENT_VERSION, updatedAt, content };
  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(request: NextRequest) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: 'Sign in to save changes.' }, { status: 401 });
  }

  const raw = await request.text();
  if (raw.length > MAX_CONTENT_BYTES) {
    return NextResponse.json({ error: 'Content is too large.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = parseContent((body as { content?: unknown })?.content ?? body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 422 });
  }

  try {
    await store().writeContent(parsed.content);
  } catch (error) {
    console.error('Content store write failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not save.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ savedAt: new Date().toISOString() });
}
