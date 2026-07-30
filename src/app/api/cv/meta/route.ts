import { NextResponse } from 'next/server';

import { CV_ASSET_KEY, store } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Metadata about the stored CV without transferring the file. Lets the Studio
 * show "cv.pdf · 240 KB · uploaded today" and lets the page decide whether to
 * render a download link at all.
 */
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const asset = await store().readAsset(CV_ASSET_KEY);
    if (!asset) return NextResponse.json({ present: false }, { headers });
    return NextResponse.json({ present: true, ...asset.meta }, { headers });
  } catch {
    return NextResponse.json({ present: false }, { headers });
  }
}
