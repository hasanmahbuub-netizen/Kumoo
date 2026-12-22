// Creates a CMS admin, or resets the password of an existing one: npm run admin:create
import { createClient } from '@libsql/client';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline';
import { SCHEMA } from './schema.mjs';

const interactive = process.stdin.isTTY;
const rl = createInterface({ input: process.stdin, output: interactive ? process.stdout : undefined });
const lines = interactive ? null : rl[Symbol.asyncIterator]();
let hidden = false;
if (interactive) {
  const write = rl._writeToOutput.bind(rl);
  rl._writeToOutput = (text) => (hidden ? undefined : write(text));
}
const ask = async (label, secret = false) => {
  if (lines) return (await lines.next()).value ?? '';
  return new Promise((resolve) => {
    rl.question(label, (answer) => {
      if (secret) process.stdout.write('\n');
      hidden = false;
      resolve(answer);
    });
    hidden = secret;
  });
};

const email = (await ask('Admin email: ')).trim().toLowerCase();
const password = await ask('Password (at least 10 characters, not shown): ', true);
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('That is not a valid email address.');
if (password.length < 10) throw new Error('The password must be at least 10 characters.');

const db = createClient({
  url: process.env.DATABASE_URL || 'file:kumoo.db',
  authToken: process.env.DATABASE_AUTH_TOKEN,
});
await db.batch(SCHEMA, 'write');
const salt = randomBytes(16).toString('hex');
const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
await db.execute({
  sql: `INSERT INTO admins (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)
        ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash`,
  args: [randomUUID(), email, hash, new Date().toISOString()],
});
await db.execute({
  sql: 'DELETE FROM sessions WHERE admin_id = (SELECT id FROM admins WHERE email = ?)',
  args: [email],
});
console.log(`Admin ready: ${email}`);
