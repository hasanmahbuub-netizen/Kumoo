import Link from 'next/link';
import { formatDateTime, orderNumber, taka } from '@/lib/format';
import type { Order } from '@/lib/types';
import { StatusBadge } from './ui';

export function OrderRows({ orders }: { orders: Order[] }) {
  return (
    <ul className="divide-y divide-kumo-border">
      {orders.map((order) => {
        const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
        return (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className="-mx-3 grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 rounded-[14px] px-3 py-3.5 hover:bg-kumo-offwhite md:grid-cols-[1.3fr_1.4fr_110px_100px]"
            >
              <span className="min-w-0">
                <span className="block truncate font-bold text-kumo-dark">{order.customer_name}</span>
                <span className="block text-[13px] text-kumo-dark/70">
                  {orderNumber(order.id)}, {formatDateTime(order.created_at)}
                </span>
              </span>
              <span className="order-3 col-span-2 min-w-0 truncate text-[14px] text-kumo-dark/80 md:order-none md:col-span-1">
                {order.items.map((item) => item.name).join(', ')}
                <span className="text-kumo-dark/70"> ({pieces})</span>
              </span>
              <span className="order-4 md:order-none">
                <StatusBadge status={order.status} />
              </span>
              <span className="text-right font-bold tabular-nums text-kumo-dark">
                {taka(order.total_amount)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
