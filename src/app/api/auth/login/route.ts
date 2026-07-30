import { NextResponse, type NextRequest } from 'next/server';

import {
  SESSION_COOKIE,
  clearAttempts,
  createToken,
  isStudioConfigured,
  recordFailure,
  sessionCookieOptions,
  tooManyAttempts,
  verifyPassword,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isStudioConfigured()) {
    return NextResponse.json(
      { error: 'Editing is disabled on this deployment.' },
      { status: 503 },
    );
  }

  // Attempts are counted per client so one address cannot grind through guesses.
  const client = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (tooManyAttempts(client)) {
    return NextResponse.json(
      { error: 'Too many attempts. Try again in a few minutes.' },
      { status: 429 },
    );
  }

  let password = '';
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!verifyPassword(password)) {
    recordFailure(client);
    // A constant delay on failure blunts timing analysis and rapid retries.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  clearAttempts(client);
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(SESSION_COOKIE, createToken(), sessionCookieOptions);
  return response;
}
