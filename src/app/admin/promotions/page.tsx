import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/ui';
import { PromoManager } from '@/components/admin/PromoManager';
import { requireAdmin } from '@/lib/auth';
import { getPromoCodes } from '@/lib/orders';

export const metadata: Metadata = { title: 'Promotions' };

export default async function PromotionsPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Promotions" />
      <PromoManager promos={await getPromoCodes()} now={Date.now()} />
    </>
  );
}
