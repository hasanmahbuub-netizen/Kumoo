import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderRows } from '@/components/admin/OrderRows';
import { Empty, PageHeader, Panel, buttonQuiet, inputClass } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getOrderCounts, getOrders } from '@/lib/orders';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/types';

export const metadata: Metadata = { title: 'Orders' };

type Search = { status?: string | string[]; q?: string | string[]; page?: string | string[] };
const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? '';

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const params = await searchParams;
  const status = ORDER_STATUSES.find((item) => item === first(params.status)) as OrderStatus | undefined;
  const search = first(params.q).slice(0, 80);
  const page = Math.min(Math.max(1, Math.trunc(Number(first(params.page))) || 1), 10_000);
  const [{ orders, hasMore }, counts] = await Promise.all([
    getOrders({ status, search, page }),
    getOrderCounts(),
  ]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const link = (next: { status?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (next.status) query.set('status', next.status);
    if (search) query.set('q', search);
    if (next.page && next.page > 1) query.set('page', String(next.page));
    const text = query.toString();
    return `/admin/orders${text ? `?${text}` : ''}`;
  };
  const tabs = [
    { value: undefined, label: 'All', count: total },
    ...ORDER_STATUSES.map((value) => ({ value, label: value, count: counts[value] ?? 0 })),
  ];

  return (
    <>
      <PageHeader title="Orders" />
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Order status" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-1">
          {tabs.map((tab) => (
            <Link
              key={tab.label}
              href={link({ status: tab.value })}
              aria-current={tab.value === status ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-[14px] font-bold capitalize ${tab.value === status ? 'border-kumo-dark bg-kumo-dark text-white' : 'border-kumo-border bg-white text-kumo-dark/80 hover:border-kumo-dark/40'}`}
            >
              {tab.label} <span className="tabular-nums">{tab.count}</span>
            </Link>
          ))}
        </nav>
        <form action="/admin/orders" className="lg:w-[280px]">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="Name, phone or order number"
            aria-label="Search orders"
            className={inputClass}
          />
        </form>
      </div>
      <Panel>
        {orders.length ? (
          <OrderRows orders={orders} />
        ) : (
          <Empty title={search || status ? 'No matching orders' : 'No orders yet'}>
            {search || status
              ? 'Try another status or search.'
              : 'New orders from the shop appear here as soon as they are placed.'}
          </Empty>
        )}
      </Panel>
      {(page > 1 || hasMore) && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between">
          {page > 1 ? (
            <Link href={link({ status, page: page - 1 })} className={buttonQuiet}>
              Newer
            </Link>
          ) : (
            <span />
          )}
          {hasMore && (
            <Link href={link({ status, page: page + 1 })} className={buttonQuiet}>
              Older
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
