import 'server-only';
import { query } from './db';
import type { Order, OrderItem, OrderStatus, PromoCode } from './types';

const PAGE_SIZE = 50;

async function withItems(orders: Omit<Order, 'items'>[]): Promise<Order[]> {
  if (!orders.length) return [];
  const items = await query<OrderItem>(
    `SELECT * FROM order_items WHERE order_id IN (${orders.map(() => '?').join(',')})`,
    orders.map((order) => order.id),
  );
  return orders.map((order) => ({ ...order, items: items.filter((item) => item.order_id === order.id) }));
}

/** Newest first. The search matches the customer's name, phone number or order number. */
export async function getOrders({
  status,
  search = '',
  page = 1,
}: { status?: OrderStatus; search?: string; page?: number } = {}) {
  const where: string[] = [];
  const args: string[] = [];
  if (status) {
    where.push('status = ?');
    args.push(status);
  }
  const term = search.trim().replace(/^#/, '').toLowerCase();
  if (term) {
    where.push('(instr(lower(customer_name), ?) > 0 OR instr(phone, ?) > 0 OR instr(id, ?) = 1)');
    args.push(term, term.replace(/[\s-]/g, '') || term, term);
  }
  const rows = await query<Omit<Order, 'items'>>(
    `SELECT * FROM orders ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...args, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  );
  return { orders: await withItems(rows.slice(0, PAGE_SIZE)), hasMore: rows.length > PAGE_SIZE };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const [order] = await withItems(await query('SELECT * FROM orders WHERE id = ?', [id]));
  return order ?? null;
}

export async function getOrderCounts() {
  const rows = await query<{ status: OrderStatus; count: number }>(
    'SELECT status, COUNT(*) AS count FROM orders GROUP BY status',
  );
  return Object.fromEntries(rows.map((row) => [row.status, row.count])) as Partial<
    Record<OrderStatus, number>
  >;
}

/** Order count and total since the first day of the current month in Dhaka, leaving out cancelled orders. */
export async function getMonthSales() {
  const month = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 7);
  const start = new Date(`${month}-01T00:00:00+06:00`).toISOString();
  const [row] = await query<{ count: number; total: number }>(
    `SELECT COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS total
     FROM orders WHERE status != 'cancelled' AND created_at >= ?`,
    [start],
  );
  return row;
}

type PromoRow = Omit<PromoCode, 'active'> & { active: number };

export async function getPromoCodes(): Promise<PromoCode[]> {
  const rows = await query<PromoRow>('SELECT * FROM promo_codes ORDER BY created_at DESC');
  return rows.map((row) => ({ ...row, active: Boolean(row.active) }));
}

/** Returns the promo when it can be used right now, or the reason it cannot. */
export async function findUsablePromo(code: string): Promise<{ promo: PromoRow } | { error: string }> {
  const [promo] = await query<PromoRow>('SELECT * FROM promo_codes WHERE code = ?', [
    code.trim().toUpperCase(),
  ]);
  if (!promo || !promo.active) return { error: 'Invalid or expired promo code.' };
  if (promo.expires_at && Date.parse(promo.expires_at) < Date.now())
    return { error: 'This promo code has expired.' };
  if (promo.max_uses !== null && promo.usage_count >= promo.max_uses) {
    return { error: 'This promo code has reached its usage limit.' };
  }
  return { promo };
}
