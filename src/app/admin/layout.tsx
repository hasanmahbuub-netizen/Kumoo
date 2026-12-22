import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireAdmin } from '@/lib/auth';
import { getOrderCounts } from '@/lib/orders';

export const metadata: Metadata = {
  title: { default: 'Command Center | KUMO', template: '%s | KUMO Command Center' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const counts = await getOrderCounts();
  return (
    <AdminShell email={admin.email} pendingOrders={counts.pending ?? 0}>
      {children}
    </AdminShell>
  );
}
