'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/categories';
import { taka } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Badge, Empty, Panel, inputClass } from './ui';

export function ProductList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const term = search.trim().toLowerCase();
  const visible = products.filter(
    (product) =>
      (!category || product.category === category) &&
      (!term || `${product.name_en} ${product.collection}`.toLowerCase().includes(term)),
  );
  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products"
          aria-label="Search products"
          className={`${inputClass} sm:max-w-[320px]`}
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Category"
          className={`${inputClass} capitalize sm:max-w-[200px]`}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <Panel>
        {visible.length ? (
          <ul className="divide-y divide-kumo-border">
            {visible.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="-mx-3 flex items-center gap-4 rounded-[14px] px-3 py-3 hover:bg-kumo-offwhite"
                >
                  {product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt=""
                      width={112}
                      height={112}
                      className="h-14 w-14 shrink-0 rounded-[12px] border border-kumo-border object-cover"
                    />
                  ) : (
                    <span className="h-14 w-14 shrink-0 rounded-[12px] bg-kumo-offwhite" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-kumo-dark">{product.name_en}</span>
                    <span className="block text-[13px] capitalize text-kumo-dark/70">{product.category}</span>
                    <span className="mt-1 flex flex-wrap gap-1.5 empty:hidden sm:hidden">
                      <Flags product={product} />
                    </span>
                  </span>
                  <span className="hidden gap-1.5 sm:flex">
                    <Flags product={product} />
                  </span>
                  <span className="min-w-[76px] text-right tabular-nums">
                    <span className="block font-bold text-kumo-dark">{taka(product.price)}</span>
                    {product.compare_at_price ? (
                      <span className="block text-[13px] text-kumo-dark/70 line-through">
                        {taka(product.compare_at_price)}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title={products.length ? 'No matching products' : 'No products yet'}>
            {products.length ? 'Try another search or category.' : 'Add your first product to open the shop.'}
          </Empty>
        )}
      </Panel>
    </>
  );
}

function Flags({ product }: { product: Product }) {
  return (
    <>
      {!product.listed && <Badge tone="gray">Hidden</Badge>}
      {product.stock <= 0 && <Badge tone="amber">Sold out</Badge>}
      {product.featured && <Badge tone="sky">Featured</Badge>}
    </>
  );
}
