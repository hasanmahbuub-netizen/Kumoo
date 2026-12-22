import { query } from '@/lib/db';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [file] = await query<{ content_type: string; data: ArrayBuffer }>(
    'SELECT content_type, data FROM media WHERE id = ?',
    [(await params).id],
  );
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(file.data, {
    headers: { 'Content-Type': file.content_type, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
