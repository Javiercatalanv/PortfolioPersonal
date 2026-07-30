import { NextResponse, type NextRequest } from 'next/server';

import { hasSession } from '@/lib/auth';
import { CV_ASSET_KEY, store, type StoredAsset } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** A CV is a document, not a media library: PDF only, 8 MB ceiling. */
const ALLOWED_TYPES = ['application/pdf'];
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * GET  — serves the stored CV inline, or 404 when none is uploaded.
 * POST — replaces it (session required).
 * DELETE — removes it (session required).
 *
 * The public URL is stable at /api/cv, so identity.resumeUrl never has to change
 * when the file does.
 */
export async function GET() {
  let asset: { data: Buffer; meta: StoredAsset } | null = null;
  try {
    asset = await store().readAsset(CV_ASSET_KEY);
  } catch (error) {
    console.error('CV read failed:', error);
  }

  if (!asset) {
    return NextResponse.json({ error: 'No CV uploaded yet.' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.data), {
    headers: {
      'Content-Type': asset.meta.contentType,
      'Content-Length': String(asset.data.length),
      'Content-Disposition': `inline; filename="${asset.meta.filename.replace(/"/g, '')}"`,
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}

export async function POST(request: NextRequest) {
  if (!(await hasSession())) {
    return NextResponse.json({ error: 'Sign in to upload a CV.' }, { status: 401 });
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const candidate = form.get('file');
    if (candidate instanceof File) file = candidate;
  } catch {
    return NextResponse.json({ error: 'Expected a multipart form upload.' }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Only PDF files are accepted.' }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'That file is larger than 8 MB.' }, { status: 413 });
  }

  const data = Buffer.from(await file.arrayBuffer());

  // Check the magic bytes too: a content type header is a claim, not proof.
  if (data.subarray(0, 4).toString('latin1') !== '%PDF') {
    return NextResponse.json({ error: 'That file does not look like a PDF.' }, { status: 415 });
  }

  const meta: StoredAsset = {
    filename: file.name || 'cv.pdf',
    contentType: 'application/pdf',
    size: data.length,
    updatedAt: new Date().toISOString(),
  };

  try {
    await store().writeAsset(CV_ASSET_KEY, data, meta);
  } catch (error) {
    console.error('CV write failed:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not save the file.' },
      { status: 500 },
    );
  }

  return NextResponse.json(meta);
}

export async function DELETE() {
  if (!(await hasSession())) {
    return NextResponse.json({ error: 'Sign in to remove the CV.' }, { status: 401 });
  }

  try {
    await store().deleteAsset(CV_ASSET_KEY);
  } catch (error) {
    console.error('CV delete failed:', error);
    return NextResponse.json({ error: 'Could not remove the file.' }, { status: 500 });
  }

  return NextResponse.json({ removed: true });
}
