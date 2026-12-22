import { randomUUID } from 'node:crypto';
import { getAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

const MAX_BYTES = 4 * 1024 * 1024;

/** The type is read from the file's own bytes, not from what the browser claims. */
function detectType(bytes: Uint8Array) {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  const file = (await request.formData()).get('file');
  if (!(file instanceof File)) return Response.json({ error: 'No file received.' }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: 'That image is over 4 MB.' }, { status: 413 });
  const data = await file.arrayBuffer();
  const type = detectType(new Uint8Array(data));
  if (!type) return Response.json({ error: 'Please use a JPG, PNG or WebP image.' }, { status: 415 });
  const id = randomUUID();
  await query('INSERT INTO media (id, content_type, data, created_at) VALUES (?, ?, ?, ?)', [
    id,
    type,
    data,
    new Date().toISOString(),
  ]);
  return Response.json({ url: `/media/${id}` });
}
