import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { OrderStatusPicker } from '@/components/admin/OrderStatusPicker';
import { PageHeader, Panel, StatusBadge, buttonQuiet } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { DELIVERY_ZONES } from '@/lib/delivery';
import { formatDateTime, orderNumber, taka } from '@/lib/format';
import { getOrderById } from '@/lib/orders';

export const metadata: Metadata = { title: 'Order' };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const order = await getOrderById((await params).id);
  if (!order) notFound();
  const zone = DELIVERY_ZONES[order.area];
  const message = encodeURIComponent(
    `Hi ${order.customer_name}! This is KUMO about your order ${orderNumber(order.id)}.`,
  );
  const totals = [
    { label: 'Items', value: taka(order.subtotal) },
    ...(order.discount_amount
      ? [{ label: `Promo ${order.promo_code ?? ''}`, value: `-${taka(order.discount_amount)}` }]
      : []),
    { label: `Delivery, ${zone?.label ?? order.area}`, value: taka(order.shipping_cost) },
  ];

  return (
    <>
      <Link
        href="/admin/orders"
        className="mb-3 inline-flex items-center gap-1.5 text-[14px] font-bold text-kumo-dark/75 hover:text-kumo-dark"
      >
        <ArrowLeft size={16} aria-hidden /> Orders
      </Link>
      <PageHeader
        title={`Order ${orderNumber(order.id)}`}
        note={`Placed ${formatDateTime(order.created_at)}`}
        action={<StatusBadge status={order.status} />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Items" className="lg:col-span-2">
          <ul className="divide-y divide-kumo-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3.5 first:pt-0">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    width={112}
                    height={112}
                    className="h-14 w-14 shrink-0 rounded-[12px] border border-kumo-border object-cover"
                  />
                ) : (
                  <span className="h-14 w-14 shrink-0 rounded-[12px] bg-kumo-offwhite" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-kumo-dark">{item.name}</span>
                  <span className="block text-[14px] text-kumo-dark/75">
                    {[`${item.quantity} × ${taka(item.unit_price)}`, item.size, item.color]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </span>
                <span className="font-bold tabular-nums text-kumo-dark">
                  {taka(item.unit_price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1.5 border-t border-kumo-border pt-4">
            {totals.map((row) => (
              <div key={row.label} className="flex justify-between gap-4 text-kumo-dark/80">
                <dt>{row.label}</dt>
                <dd className="tabular-nums">{row.value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 pt-2 text-[18px] font-bold text-kumo-dark">
              <dt>Total to collect</dt>
              <dd className="tabular-nums">{taka(order.total_amount)}</dd>
            </div>
          </dl>
        </Panel>
        <div className="grid gap-6">
          <Panel title="Status">
            <OrderStatusPicker id={order.id} status={order.status} />
          </Panel>
          <Panel title="Deliver to">
            <address className="not-italic text-kumo-dark/85">
              <span className="block font-bold text-kumo-dark">{order.customer_name}</span>
              <a href={`tel:${order.phone}`} className="block hover:underline">
                {order.phone}
              </a>
              <span className="mt-2 block whitespace-pre-line break-words">{order.address}</span>
              <span className="mt-2 block text-[14px] text-kumo-dark/70">
                {zone ? `${zone.label}, ${zone.eta}` : order.area}
              </span>
            </address>
            <a
              href={`https://wa.me/88${order.phone}?text=${message}`}
              target="_blank"
              rel="noreferrer"
              className={`${buttonQuiet} mt-5 w-full`}
            >
              Message on WhatsApp
            </a>
          </Panel>
        </div>
      </div>
    </>
  );
}
