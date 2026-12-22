'use server';

import { randomUUID } from 'node:crypto';
import { batch, query } from '@/lib/db';
import { DELIVERY_ZONES } from '@/lib/delivery';
import { findUsablePromo } from '@/lib/orders';
import type { CartItem, DeliveryZone } from '@/lib/types';

type OrderForm = { name: string; phone: string; address: string; area: DeliveryZone; total: number };
type OrderResult =
  | { error: string; unavailableProductId?: string }
  | { error?: undefined; success: true; orderId: string; totalAmount: number };
type PromoResult = { error: string } | { error?: undefined; success: true; discount_percentage: number };

export async function validatePromoCode(code: string): Promise<PromoResult> {
  const result = await findUsablePromo(String(code));
  if ('error' in result) return { error: result.error };
  return { success: true, discount_percentage: result.promo.discount_percentage };
}

/** Prices, discount and delivery are always recalculated here; the browser's figures are never trusted. */
export async function submitOrder(
  form: OrderForm,
  items: CartItem[],
  promoCode?: string,
): Promise<OrderResult> {
  const name = String(form?.name ?? '')
    .trim()
    .slice(0, 120);
  const phone = String(form?.phone ?? '').replace(/[\s-]/g, '');
  const address = String(form?.address ?? '')
    .trim()
    .slice(0, 600);
  if (!name || !phone || !address) return { error: 'Please fill in all delivery details.' };
  if (!/^01[3-9]\d{8}$/.test(phone)) return { error: 'Please enter a valid Bangladesh phone number.' };
  if (!Object.hasOwn(DELIVERY_ZONES, form.area)) return { error: 'Please choose a delivery method.' };
  if (!Array.isArray(items) || items.length === 0 || items.length > 50)
    return { error: 'Your bag is empty.' };

  const products = await query<{ id: string; name_en: string; price: number; stock: number; images: string }>(
    `SELECT id, name_en, price, stock, images FROM products WHERE id IN (${items.map(() => '?').join(',')})`,
    items.map((item) => String(item.id)),
  );
  const lines = [];
  for (const item of items) {
    const product = products.find((candidate) => candidate.id === String(item.id));
    if (!product || product.stock <= 0) {
      return {
        error: `"${product?.name_en ?? String(item.name)}" is no longer available and was removed from your bag.`,
        unavailableProductId: String(item.id),
      };
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
      return { error: 'Please check the item quantities.' };
    lines.push({ product, quantity, size: item.size, color: item.color });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  let discount = 0;
  let promo: string | null = null;
  if (promoCode) {
    const result = await findUsablePromo(String(promoCode));
    if ('error' in result) return { error: result.error };
    promo = result.promo.code;
    discount = Math.round(subtotal * (result.promo.discount_percentage / 100));
  }
  const shipping = DELIVERY_ZONES[form.area].fee;
  const total = subtotal - discount + shipping;
  const orderId = randomUUID();
  const now = new Date().toISOString();

  await batch([
    {
      sql: `INSERT INTO orders (id, customer_name, phone, address, area, subtotal, discount_amount, promo_code,
              shipping_cost, total_amount, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [orderId, name, phone, address, form.area, subtotal, discount, promo, shipping, total, now, now],
    },
    ...lines.map(({ product, quantity, size, color }) => ({
      sql: `INSERT INTO order_items (id, order_id, product_id, name, image, size, color, quantity, unit_price)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        randomUUID(),
        orderId,
        product.id,
        product.name_en,
        JSON.parse(product.images)[0] ?? '',
        size ? String(size).slice(0, 60) : null,
        color ? String(color).slice(0, 60) : null,
        quantity,
        product.price,
      ],
    })),
    ...(promo
      ? [{ sql: 'UPDATE promo_codes SET usage_count = usage_count + 1 WHERE code = ?', args: [promo] }]
      : []),
  ]);
  return { success: true, orderId, totalAmount: total };
}
