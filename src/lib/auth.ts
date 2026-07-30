import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * Session handling for the Studio.
 *
 * A single password unlocks editing. On success the server issues an HMAC-signed
 * token in an HTTP-only cookie, so the browser can never read or forge it and the
 * password itself is never stored client-side.
 *
 * Nothing here trusts the client: every write endpoint calls requireSession()
 * before touching the store.
 */

export const SESSION_COOKIE = 'studio_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // one week

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 24) {
    throw new Error(
      'SESSION_SECRET is missing or too short. Set a random string of at least 24 characters.',
    );
  }
  return value;
}

/** True when a password has been configured, i.e. editing is possible at all. */
export function isStudioConfigured(): boolean {
  return Boolean(process.env.STUDIO_PASSWORD && process.env.SESSION_SECRET);
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Compares the submitted password without leaking length or position by timing. */
export function verifyPassword(submitted: string): boolean {
  const expected = process.env.STUDIO_PASSWORD;
  if (!expected) return false;
  // Hash both sides first so the comparison is always over equal-length buffers.
  const hash = (value: string) => createHmac('sha256', secret()).update(value).digest('hex');
  return safeEqual(hash(submitted), hash(expected));
}

export function createToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = randomBytes(8).toString('base64url');
  const payload = `${expiresAt}.${nonce}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expiresAt, nonce, signature] = parts;
  if (!safeEqual(sign(`${expiresAt}.${nonce}`), signature)) return false;

  const expiry = Number(expiresAt);
  return Number.isFinite(expiry) && expiry > Math.floor(Date.now() / 1000);
}

/** Reads the session cookie. Returns false rather than throwing when unset. */
export async function hasSession(): Promise<boolean> {
  try {
    const store = await cookies();
    return verifyToken(store.get(SESSION_COOKIE)?.value);
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_TTL_SECONDS,
};

/**
 * Crude but effective brute-force brake. In-memory, so it resets when the
 * process restarts; that is acceptable for a single-user portfolio and avoids
 * pulling in a store just for this.
 */
const attempts = new Map<string, { count: number; firstAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function tooManyAttempts(key: string): boolean {
  const record = attempts.get(key);
  if (!record) return false;
  if (Date.now() - record.firstAt > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

export function recordFailure(key: string): void {
  const record = attempts.get(key);
  if (!record || Date.now() - record.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: Date.now() });
    return;
  }
  record.count += 1;
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}
