import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient, type Client, type InArgs, type InStatement } from '@libsql/client';
import { SCHEMA } from '../../scripts/schema.mjs';

/**
 * Local development uses a file next to the project. In production set DATABASE_URL (libsql://...)
 * and DATABASE_AUTH_TOKEN; the SQL is the same for both.
 */
const globalForDb = globalThis as unknown as { kumooDb?: Promise<Client> };

async function open(): Promise<Client> {
  const url = process.env.DATABASE_URL || 'file:kumoo.db';
  if (process.env.VERCEL && url.startsWith('file:')) {
    throw new Error('Set DATABASE_URL to a hosted database: files are not kept between requests on Vercel.');
  }
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await client.batch(SCHEMA, 'write');
  await seedCatalog(client);
  return client;
}

/** Fills a brand-new database with the catalogue recovered from the original site. Runs once, ever. */
async function seedCatalog(client: Client) {
  const seeded = await client.execute("SELECT 1 FROM app_meta WHERE key = 'catalog_seeded'");
  if (seeded.rows.length) return;
  const catalog = JSON.parse(await readFile(path.join(process.cwd(), 'data/catalog.json'), 'utf8'));
  const statements: InStatement[] = catalog.map((product: Record<string, unknown>) => ({
    sql: `INSERT OR IGNORE INTO products
      (id, name_en, slug, description_en, price, compare_at_price, category, collection, stock, images,
       featured, listed, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      product.id,
      product.name_en,
      product.slug,
      product.description_en,
      product.price,
      product.compare_at_price ?? null,
      product.category,
      product.collection,
      product.stock,
      JSON.stringify(product.images),
      product.featured ? 1 : 0,
      product.listed ? 1 : 0,
      product.sort_order,
      product.created_at,
      product.created_at,
    ] as InArgs,
  }));
  statements.push("INSERT OR IGNORE INTO app_meta (key, value) VALUES ('catalog_seeded', '1')");
  await client.batch(statements, 'write');
}

export function db(): Promise<Client> {
  globalForDb.kumooDb ??= open().catch((error) => {
    globalForDb.kumooDb = undefined;
    throw error;
  });
  return globalForDb.kumooDb;
}

export async function query<T>(sql: string, args: InArgs = []): Promise<T[]> {
  const result = await (await db()).execute({ sql, args });
  return result.rows.map((row) => ({ ...row })) as T[];
}

export async function batch(statements: InStatement[]) {
  return (await db()).batch(statements, 'write');
}
