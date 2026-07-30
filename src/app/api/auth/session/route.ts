import { NextResponse } from 'next/server';

import { hasSession, isStudioConfigured } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Tells the client whether editing is possible at all, and whether this browser
 * is signed in. Deliberately says nothing else — no username, no hints.
 */
export async function GET() {
  return NextResponse.json(
    { configured: isStudioConfigured(), authenticated: await hasSession() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
