import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { batch, query } from './db';
import { SESSION_COOKIE } from './session-cookie';

const scryptAsync = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
const SESSION_DAYS = 7;
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

async function passwordMatches(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(await scryptAsync(password, salt, expected.length), expected);
}

export async function signIn(email: string, password: string, ip: string): Promise<{ error?: string }> {
  const now = Date.now();
  const [{ attempts }] = await query<{ attempts: number }>(
    'SELECT COUNT(*) AS attempts FROM login_attempts WHERE ip = ? AND attempted_at > ?',
    [ip, now - ATTEMPT_WINDOW_MS],
  );
  if (attempts >= MAX_ATTEMPTS) return { error: 'Too many attempts. Please try again in 15 minutes.' };

  const [admin] = await query<{ id: string; password_hash: string }>(
    'SELECT id, password_hash FROM admins WHERE email = ?',
    [email.trim().toLowerCase()],
  );
  // Hash even when the email is unknown so the response time does not reveal which emails exist.
  const valid = await passwordMatches(
    password,
    admin?.password_hash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`,
  );
  if (!admin || !valid) {
    await batch([
      { sql: 'DELETE FROM login_attempts WHERE attempted_at < ?', args: [now - ATTEMPT_WINDOW_MS] },
      { sql: 'INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)', args: [ip, now] },
    ]);
    return { error: 'Invalid email or password.' };
  }

  const token = randomBytes(32).toString('hex');
  const expires = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await batch([
    { sql: 'DELETE FROM sessions WHERE expires_at < ?', args: [now] },
    {
      sql: 'INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)',
      args: [hashToken(token), admin.id, expires],
    },
    { sql: 'DELETE FROM login_attempts WHERE ip = ?', args: [ip] },
  ]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expires),
  });
  return {};
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
  jar.delete(SESSION_COOKIE);
}

export async function getAdmin() {
  if (isAdminOpen()) return { id: 'open', email: null };
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [admin] = await query<{ id: string; email: string | null }>(
    `SELECT admins.id, admins.email FROM sessions JOIN admins ON admins.id = sessions.admin_id
     WHERE token_hash = ? AND expires_at > ?`,
    [hashToken(token), Date.now()],
  );
  return admin ?? null;
}

/**
 * The Command Center is open without signing in while the site is only on this computer.
 * A published site always asks for a login, unless ADMIN_OPEN=true is set on purpose.
 */
export const isAdminOpen = () => process.env.NODE_ENV !== 'production' || process.env.ADMIN_OPEN === 'true';

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect('/login');
  return admin;
}
