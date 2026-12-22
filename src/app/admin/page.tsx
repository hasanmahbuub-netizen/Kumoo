import Link from 'next/link';
import { OrderRows } from '@/components/admin/OrderRows';
import { Empty, PageHeader, Panel, buttonPrimary } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { taka } from '@/lib/format';
import { getMonthSales, getOrderCounts, getOrders, getPromoCodes } from '@/lib/orders';
import { getAllProducts } from '@/lib/products';
import type { PromoCode } from '@/lib/types';

const isUsable = (promo: PromoCode, now: number) =>
  promo.active &&
  (!promo.expires_at || Date.parse(promo.expires_at) >= now) &&
  (promo.max_uses === null || promo.usage_count < promo.max_uses);

export default async function OverviewPage() {
  await requireAdmin();
  const [counts, month, pending, latest, products, promos] = await Promise.all([
    getOrderCounts(),
    getMonthSales(),
    getOrders({ status: 'pending' }),
    getOrders(),
    getAllProducts(),
    getPromoCodes(),
  ]);
  const now = Date.now();
  const soldOut = products.filter((product) => product.listed && product.stock <= 0).length;
  const stats = [
    {
      label: 'Waiting for you',
      value: counts.pending ?? 0,
      note: 'pending orders',
      href: '/admin/orders?status=pending',
    },
    {
      label: 'Sales this month',
      value: taka(month.total),
      note: `${month.count} ${month.count === 1 ? 'order' : 'orders'}, cancelled left out`,
      href: '/admin/orders',
    },
    {
      label: 'In the shop',
      value: products.filter((product) => product.listed).length,
      note: soldOut ? `${soldOut} sold out` : 'all available',
      href: '/admin/products',
    },
    {
      label: 'Active promo codes',
      value: promos.filter((promo) => isUsable(promo, now)).length,
      note: `${promos.length} in total`,
      href: '/admin/promotions',
    },
  ];
  const showPending = pending.orders.length > 0;
  const orders = (showPending ? pending.orders : latest.orders).slice(0, 8);

  return (
    <>
      <PageHeader
        title="Overview"
        action={
          <Link href="/admin/products/new" className={buttonPrimary}>
            Add product
          </Link>
        }
      />
      <div className="mb-6 grid grid-cols-2 overflow-hidden rounded-lg border border-kumo-border bg-kumo-border gap-px lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="bg-white p-5 hover:bg-kumo-offwhite">
            <span className="block text-[14px] font-bold text-kumo-dark/75">{stat.label}</span>
            <span className="mt-1 block font-display text-[28px] font-bold leading-tight tabular-nums text-kumo-dark">
              {stat.value}
            </span>
            <span className="block text-[13px] text-kumo-dark/70">{stat.note}</span>
          </Link>
        ))}
      </div>
      <Panel
        title={showPending ? 'Orders to confirm' : 'Latest orders'}
        action={
          <Link href="/admin/orders" className="text-[14px] font-bold text-kumo-terracotta hover:underline">
            All orders
          </Link>
        }
      >
        {orders.length ? (
          <OrderRows orders={orders} />
        ) : (
          <Empty title="No orders yet">
            New orders from the shop appear here as soon as they are placed.
          </Empty>
        )}
      </Panel>
    </>
  );
}
