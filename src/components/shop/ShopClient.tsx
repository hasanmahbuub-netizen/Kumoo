'use client';

import type { CSSProperties } from 'react';
import type { Product } from '@/lib/types';
import { useEffect, useMemo, useState, ViewTransition } from 'react';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import Image from 'next/image';
import { PeekSheet } from '@/components/product/PeekSheet';

export function ShopClient({
  products,
  initialCategory = 'all',
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [peekProduct, setPeekProduct] = useState<Product | null>(null);
  const [peekOpen, setPeekOpen] = useState(false);
  useEffect(() => setCategory(initialCategory), [initialCategory]);
  const categories = useMemo(
    () => [
      {
        id: 'all',
        label: 'Everything',
        count: products.length,
      },
      {
        id: 'plushies',
        label: 'Plushies',
        count: products.filter((item) => item.category === 'plushies').length,
      },
      {
        id: 'bags',
        label: 'Bags',
        count: products.filter((item) => item.category === 'bags').length,
      },
      {
        id: 'accessories',
        label: 'Accessories',
        count: products.filter((item) => item.category === 'accessories').length,
      },
      {
        id: 'clothing',
        label: 'Clothing',
        count: products.filter((item) => item.category === 'clothing').length,
      },
    ],
    [products],
  );
  const visible = useMemo(
    () => (category === 'all' ? products : products.filter((item) => item.category === category)),
    [category, products],
  );
  return (
    <div className="relative min-h-screen bg-[#F6F4F9] overflow-hidden">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.15]  z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container relative z-10 pt-20 pb-32">
        <div className="mb-10 flex flex-col items-center">
          <div className="bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.1)] transform rotate-[-2deg] border border-[#DCD5E6] relative w-max max-w-full">
            <Tape color="lilac" className="-top-4 left-1/2 -translate-x-1/2 w-28! rotate-3" />
            <h1 className="font-handwriting font-bold text-[clamp(34px,10vw,40px)] md:text-[60px] text-center text-kumo-dark leading-none tracking-tight">
              The Studio Floor.
            </h1>
            <p className="text-kumo-terracotta font-handwriting text-[20px] text-center mt-2">
              Every piece, handmade. Pick your favorite.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-6 mb-12 md:mb-14 relative px-2">
          {categories.map((item, index) => (
            <button
              key={item.id}
              onClick={() => setCategory(item.id)}
              aria-pressed={category === item.id}
              className={`relative group px-4 py-2 sm:px-6 transition-transform hover:scale-105 md:hover:scale-110 ${category === item.id ? 'z-20' : 'z-10'}`}
            >
              <div
                className={`block md:hidden absolute inset-0 bg-white border border-[#DCD5E6] shadow-sm transition-all duration-300 ${category === item.id ? '-translate-y-1 shadow-md bg-[#F6F4F9]' : 'opacity-80'}`}
                style={{
                  clipPath: 'polygon(0 0, 100% 5%, 95% 100%, 5% 95%)',
                }}
              />
              <div
                className={`hidden md:block absolute inset-0 transition-transform group-hover:rotate-0 ${category === item.id ? 'rotate-0 shadow-md' : (index % 2 == 0 ? 2 : -2) == 2 ? 'rotate-2' : '-rotate-2'}`}
              >
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                  viewBox="0 0 100 100"
                >
                  <path
                    d="M5 5 L95 2 L98 95 L2 98 Z"
                    fill={category === item.id ? '#8ECAE6' : '#ffffff'}
                    stroke="#1A1826"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className="transition-colors duration-300"
                  />
                </svg>
              </div>
              <Tape color="teal" className="hidden md:block -top-2.5 -left-1 w-10! h-5! -rotate-12" />
              <span
                className={`relative font-display font-bold text-[14px] sm:text-[16px] tracking-wider uppercase ${category === item.id ? 'text-kumo-dark' : 'text-kumo-dark/60 md:text-kumo-dark/80 group-hover:text-kumo-dark'}`}
              >
                {item.label} <span className="text-[12px] opacity-60">({item.count})</span>
              </span>
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <div className="text-center py-24 font-handwriting text-2xl text-kumo-dark/70">
            Nothing here yet - our maker is dreaming up something new.
          </div>
        ) : (
          <div className="flex flex-col md:flex-row flex-wrap justify-center items-center gap-x-4 sm:gap-x-8 gap-y-0 md:gap-y-10 relative px-2 sm:px-4 md:px-0">
            {visible.map((item, index) => {
              const deskRotation = index % 2 == 0 ? (index % 3 == 0 ? 4 : -3) : index % 4 == 0 ? -6 : 5;
              const rotation = index % 2 == 0 ? -3 : 4;
              const overlap = index === 0 ? 0 : -10;
              const soldOut = item.stock === 0;
              return (
                <div
                  key={item.id}
                  className="relative group w-[85vw] sm:w-[220px] lg:w-[260px] md:!mt-0 md:!rotate-[var(--desk-rot)]"
                  style={
                    {
                      '--desk-rot': `${deskRotation}deg`,
                      transform: `rotate(${rotation}deg)`,
                      marginTop: `${overlap}px`,
                      zIndex: index,
                    } as CSSProperties
                  }
                >
                  <Link
                    href={`/shop/${item.slug}`}
                    className="block outline-none focus-visible:ring-2 focus-visible:ring-kumo-terracotta focus-visible:ring-offset-2 rounded-sm"
                  >
                    <div
                      className={`bg-[#EBE7F2] p-4 pb-6 sm:p-5 sm:pb-7 shadow-[0_20px_40px_rgba(0,0,0,0.2)] md:shadow-[0_15px_30px_rgba(0,0,0,0.08)] border border-[#DCD5E6] transition-all duration-700 group-hover:-translate-y-[20px] group-hover:scale-[1.03] group-hover:shadow-[0_40px_60px_rgba(0,0,0,0.3)] md:group-hover:shadow-[0_40px_60px_rgba(0,0,0,0.15)] md:group-hover:rotate-0 group-hover:z-[100] ruled-paper rounded-[2px] ${soldOut ? 'opacity-80' : ''}`}
                    >
                      <Tape color={index % 2 ? 'lilac' : 'teal'} className="-top-3.5 left-1/2 -translate-x-1/2 rotate-2 transition-transform group-hover:-translate-y-[2px]" />
                      <svg
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none mix-blend-multiply"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                      >
                        <circle
                          cx="50"
                          cy="40"
                          r="35"
                          fill="none"
                          stroke="#74B4C0"
                          strokeWidth="0.5"
                          strokeDasharray="2 4"
                        />
                        <line
                          x1="15"
                          y1="40"
                          x2="85"
                          y2="40"
                          stroke="#74B4C0"
                          strokeWidth="0.5"
                          strokeDasharray="2 4"
                        />
                        <line
                          x1="50"
                          y1="5"
                          x2="50"
                          y2="75"
                          stroke="#74B4C0"
                          strokeWidth="0.5"
                          strokeDasharray="2 4"
                        />
                      </svg>
                      <div className="relative aspect-[4/5] bg-kumo-border/20 overflow-hidden border border-[#DCD5E6] p-1 bg-white">
                        <ViewTransition name={`plushie-${item.id}`} share="morph" default="none">
                          <Image
                          src={item.images[0]}
                          alt={item.name_en}
                          fill
                          loading={index < 4 ? 'eager' : 'lazy'}
                          className="object-cover transition-all duration-700"
                          sizes="(max-width: 768px) 85vw, 260px"
                        />
                        </ViewTransition>
                        <div className="hidden md:flex absolute bottom-3 left-0 right-0 justify-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 z-20 pointer-events-none">
                          <button
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              setPeekProduct(item);
                              setPeekOpen(true);
                            }}
                            aria-label={`Quick view of ${item.name_en}`}
                            className="pointer-events-auto bg-white/95 px-2 sm:px-4 py-[6px] sm:py-[8px] rounded-[2px] text-[#2A2736] hover:text-kumo-terracotta shadow-[0_10px_20px_rgba(0,0,0,0.1)] flex items-center gap-1 sm:gap-2 transition-transform transform scale-95 group-hover:scale-100 border border-[#DCD5E6] will-change-transform"
                          >
                            <svg
                              className="w-4 h-4"
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span className="font-handwriting font-bold text-[15px] tracking-wide pt-[2px]">
                              Take a Sneak Peek
                            </span>
                          </button>
                        </div>
                      </div>
                      <div className="mt-4 sm:mt-5 w-full text-center px-1 flex flex-col items-center">
                        <h3 className="font-handwriting font-bold text-[16px] sm:text-[22px] text-[#1A1826] leading-tight border-b border-[#1A1826]/20 pb-[4px] tracking-wide max-w-full">
                          {item.name_en}
                        </h3>
                        <p className="font-handwriting text-kumo-terracotta text-[16px] sm:text-[20px] font-bold mt-[6px]">
                          ৳{item.price}
                        </p>
                      </div>
                      {soldOut && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 border-4 border-kumo-dark/80 text-kumo-dark/80 font-display font-black text-2xl uppercase tracking-widest px-4 py-1 pointer-events-none mix-blend-multiply bg-white/40 backdrop-blur-sm">
                          ARCHIVED
                        </div>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <PeekSheet
        product={peekProduct}
        isOpen={peekOpen}
        onClose={() => {
          setPeekOpen(false);
          setTimeout(() => setPeekProduct(null), 250);
        }}
      />
    </div>
  );
}
