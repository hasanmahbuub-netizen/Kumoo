import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ShopClient } from '@/components/shop/ShopClient';
import { ShopFromAddress } from '@/components/shop/ShopFromAddress';
import { getListedProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All | KUMO',
  description:
    'Browse the full KUMO collection - handmade crochet plushies, amigurumi, tote bags, keychains, and apparel, each crocheted by hand in Dhaka, Bangladesh.',
  alternates: { canonical: '/shop' },
};

/** Without a server, the category in the address is read in the browser. */
export default async function ShopPage() {
  const products = await getListedProducts();
  return (
    <Suspense fallback={<ShopClient products={products} />}>
      <ShopFromAddress products={products} />
    </Suspense>
  );
}
