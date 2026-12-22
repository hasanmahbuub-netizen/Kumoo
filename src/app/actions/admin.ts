'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { CATEGORIES } from '@/lib/categories';
import { query } from '@/lib/db';
import { ORDER_STATUSES, type OrderStatus, type ProductOptions } from '@/lib/types';

type Result = { error?: string };

export type ProductInput = {
  name_en: string;
  slug: string;
  description_en: string;
  price: number;
  compare_at_price: number | null;
  category: string;
  collection: string;
  available: boolean;
  featured: boolean;
  listed: boolean;
  sort_order: number;
  images: string[];
  options: ProductOptions;
};

const refresh = () => revalidatePath('/', 'layout');
const text = (value: unknown, max: number) =>
  String(value ?? '')
    .trim()
    .slice(0, max);
const isWhole = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
const isDuplicate = (error: unknown) => error instanceof Error && /UNIQUE constraint/i.test(error.message);

/** Creates the product when id is null, otherwise updates it. */
export async function saveProduct(id: string | null, input: ProductInput): Promise<Result & { id?: string }> {
  await requireAdmin();
  const name = text(input.name_en, 120);
  const slug = text(input.slug, 120).toLowerCase();
  if (!name) return { error: 'Give the product a name.' };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    return { error: 'The web address can only use small letters, numbers and dashes.' };
  if (!isWhole(input.price, 0, 10_000_000)) return { error: 'Enter the price as a whole number of taka.' };
  if (input.compare_at_price !== null && !isWhole(input.compare_at_price, 0, 10_000_000))
    return { error: 'Enter the old price as a whole number of taka, or leave it empty.' };
  if (!(CATEGORIES as readonly string[]).includes(input.category)) return { error: 'Choose a category.' };
  if (!isWhole(input.sort_order, 0, 100_000)) return { error: 'Enter the position as a whole number.' };
  const images = (Array.isArray(input.images) ? input.images : []).map(String).slice(0, 12);
  if (!images.length) return { error: 'Add at least one photo.' };
  if (images.some((url) => !/^\/(products|media)\/[^\\]+$/.test(url)))
    return { error: 'One of the photos is not valid. Remove it and upload it again.' };
  const sizes = [...new Set((input.options?.sizes ?? []).map((size) => text(size, 40)).filter(Boolean))];
  const colors = (input.options?.colors ?? [])
    .map((color) => ({ name: text(color.name, 40), hex: text(color.hex, 7) }))
    .filter((color) => color.name);
  if (colors.some((color) => !/^#[0-9a-f]{6}$/i.test(color.hex)))
    return { error: 'Pick a shade for every color.' };

  const now = new Date().toISOString();
  const fields = {
    name_en: name,
    slug,
    description_en: text(input.description_en, 4000),
    price: input.price,
    compare_at_price: input.compare_at_price,
    category: input.category,
    collection: text(input.collection, 60).toLowerCase(),
    stock: input.available ? 1 : 0,
    options: JSON.stringify({ sizes, colors }),
    images: JSON.stringify(images),
    featured: input.featured ? 1 : 0,
    listed: input.listed ? 1 : 0,
    sort_order: input.sort_order,
    updated_at: now,
  };
  const columns = Object.keys(fields);
  const values = Object.values(fields);
  const productId = id ?? randomUUID();
  try {
    if (id) {
      const updated = await query(
        `UPDATE products SET ${columns.map((column) => `${column} = ?`).join(', ')} WHERE id = ? RETURNING id`,
        [...values, id],
      );
      if (!updated.length) return { error: 'This product no longer exists.' };
    } else {
      await query(
        `INSERT INTO products (id, created_at, ${columns.join(', ')}) VALUES (?, ?, ${columns.map(() => '?').join(', ')})`,
        [productId, now, ...values],
      );
    }
  } catch (error) {
    if (isDuplicate(error)) return { error: 'Another product already uses that web address.' };
    throw error;
  }
  refresh();
  return { id: productId };
}

/** Past orders keep their own copy of the name, photo and price, so they are not affected. */
export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  await query('DELETE FROM products WHERE id = ?', [String(id)]);
  refresh();
  return {};
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Result> {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return { error: 'Unknown status.' };
  const updated = await query('UPDATE orders SET status = ?, updated_at = ? WHERE id = ? RETURNING id', [
    status,
    new Date().toISOString(),
    String(id),
  ]);
  if (!updated.length) return { error: 'This order no longer exists.' };
  revalidatePath('/admin', 'layout');
  return {};
}

export type PromoInput = { code: string; discount: number; maxUses: number | null; expiresOn: string | null };

export async function createPromo(input: PromoInput): Promise<Result> {
  await requireAdmin();
  const code = text(input.code, 30).toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code))
    return { error: 'Use 3 to 30 letters or numbers for the code, with no spaces.' };
  if (!isWhole(input.discount, 1, 100)) return { error: 'The discount must be between 1 and 100 percent.' };
  if (input.maxUses !== null && !isWhole(input.maxUses, 1, 1_000_000))
    return { error: 'The usage limit must be a whole number, or empty for no limit.' };
  let expires: string | null = null;
  if (input.expiresOn) {
    // The code works until the end of the chosen day in Dhaka.
    const end = new Date(`${input.expiresOn}T23:59:59+06:00`);
    if (Number.isNaN(end.getTime())) return { error: 'Choose a valid end date.' };
    if (end.getTime() < Date.now()) return { error: 'The end date has already passed.' };
    expires = end.toISOString();
  }
  try {
    await query(
      `INSERT INTO promo_codes (id, code, discount_percentage, max_uses, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [randomUUID(), code, input.discount, input.maxUses, expires, new Date().toISOString()],
    );
  } catch (error) {
    if (isDuplicate(error)) return { error: `${code} already exists.` };
    throw error;
  }
  revalidatePath('/admin', 'layout');
  return {};
}

export async function setPromoActive(id: string, active: boolean): Promise<Result> {
  await requireAdmin();
  await query('UPDATE promo_codes SET active = ? WHERE id = ?', [active ? 1 : 0, String(id)]);
  revalidatePath('/admin', 'layout');
  return {};
}

export async function deletePromo(id: string): Promise<Result> {
  await requireAdmin();
  await query('DELETE FROM promo_codes WHERE id = ?', [String(id)]);
  revalidatePath('/admin', 'layout');
  return {};
}
