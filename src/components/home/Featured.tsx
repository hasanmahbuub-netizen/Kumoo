'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { PeekSheet } from '@/components/product/PeekSheet';
import { ProductCard } from '@/components/product/ProductCard';
import { Reveal } from './Reveal';

const DELAYS = ['delay-0', 'delay-80', 'delay-160'];

function ArrowIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  );
}

export function Featured({ products }: { products: Product[] }) {
  const [peekProduct, setPeekProduct] = useState<Product | null>(null);
  const [peekOpen, setPeekOpen] = useState(false);
  const openPeek = (product: Product) => {
    setPeekProduct(product);
    setPeekOpen(true);
  };
  return (
    <section className="py-[clamp(60px,8vw,96px)] bg-kumo-canvas relative z-0 overflow-hidden">
      <div className="layout-container max-w-[1200px] mx-auto">
        <Reveal>
          <div className="flex flex-col items-center text-center mb-16">
            <span className="text-[17px] text-kumo-terracotta font-handwriting font-bold -rotate-1">Latest finishes</span>
            <h2 className="font-display font-extrabold text-[36px] md:text-[48px] text-kumo-dark leading-tight mb-2 tracking-tight">
              Handmade Crochet Creations.
            </h2>
            <p className="text-[20px] text-kumo-dark font-handwriting mt-2 font-bold">
              Fresh off the hook. Grab these unique companions before they&apos;re gone.
            </p>
          </div>
        </Reveal>
        {products.length === 0 && (
          <div className="text-center py-16 font-handwriting text-2xl text-kumo-dark/70">
            New pieces are on the hook - check back soon.
          </div>
        )}
        <div className="hidden md:block columns-3 lg:columns-4 gap-6 space-y-6 pt-4">
          {products.slice(0, 8).map((product, index) => (
            <div key={product.id} className="break-inside-avoid pt-4">
              <Reveal delayClass={DELAYS[index % 3]}>
                <ProductCard product={product} onQuickView={openPeek} index={index} />
              </Reveal>
            </div>
          ))}
        </div>
        <div className="md:hidden flex justify-end px-6 -mt-8 mb-2">
          <span className="font-handwriting text-kumo-terracotta text-[18px] font-bold flex items-center gap-2">
            Swipe to explore
            <ArrowIcon className="w-5 h-5" />
          </span>
        </div>
        <div className="flex md:hidden overflow-x-auto snap-x snap-mandatory hide-scrollbar pl-4 pr-12 gap-6 w-full -mx-4 pb-8">
          {products.slice(0, 4).map((product, index) => (
            <div key={product.id} className="snap-center shrink-0 w-[85vw]">
              <ProductCard product={product} onQuickView={openPeek} index={index} />
            </div>
          ))}
        </div>
        <Reveal delayClass="delay-160">
          <div className="mt-16 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 font-bold text-kumo-dark border-b-2 border-kumo-terracotta pb-1 hover:text-kumo-terracotta transition-colors"
            >
              View all projects
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </div>
      <PeekSheet product={peekProduct} isOpen={peekOpen} onClose={() => setPeekOpen(false)} />
    </section>
  );
}
