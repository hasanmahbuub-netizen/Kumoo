import type { Metadata } from 'next';
import { ShopClient } from '@/components/shop/ShopClient';
import { getListedProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All | KUMO',
  description:
    'Browse the full KUMO collection - handmade crochet plushies, amigurumi, tote bags, keychains, and apparel, each crocheted by hand in Dhaka, Bangladesh.',
  alternates: { canonical: '/shop' },
};

type Props = { searchParams: Promise<{ cat?: string | string[] }> };

export default async function ShopPage({ searchParams }: Props) {
  const [products, { cat }] = await Promise.all([getListedProducts(), searchParams]);
  return <ShopClient products={products} initialCategory={typeof cat === 'string' ? cat : 'all'} />;
}
