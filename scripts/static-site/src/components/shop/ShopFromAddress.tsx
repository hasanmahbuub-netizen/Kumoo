'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShopClient } from '@/components/shop/ShopClient';
import type { Product } from '@/lib/types';

/** The page is built showing everything, so the category can only be picked once it is open. */
export function ShopFromAddress({ products }: { products: Product[] }) {
  const wanted = useSearchParams().get('cat') ?? 'all';
  const [category, setCategory] = useState('all');
  useEffect(() => setCategory(wanted), [wanted]);
  return <ShopClient products={products} initialCategory={category} />;
}
