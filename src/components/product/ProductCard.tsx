'use client';

import { type ComponentProps, ViewTransition } from 'react';
import type { Product } from '@/lib/types';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { useCartStore } from '@/store/cart';

function CardLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}</Link>;
}
export function ProductCard({
  product,
  index = 0,
  morph = false,
  onQuickView,
}: {
  product: Product;
  index?: number;
  /** Let the picture grow into the product page. Only for lists that show each product once. */
  morph?: boolean;
  onQuickView?: (product: Product) => void;
}) {
  const delay = `${50 * index}ms`;
  const addItem = useCartStore((state) => state.addItem);
  const hours = (() => {
    let t = 0;
    const s = String(product.id || '');
    for (let e = 0; e < s.length; e++) t += s.charCodeAt(e);
    return (t % 3) + 2;
  })();
  return (
    <CardLink
      href={`/shop/${product.slug}`}
      className="product-card group relative flex flex-col h-full cursor-pointer animate-up is-visible md:bg-[#EBE7F2] p-2 md:p-4 md:pb-5 md:shadow-[0_15px_30px_rgba(0,0,0,0.08)] md:border md:border-[#DCD5E6] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(0,0,0,0.15)] md:ruled-paper z-10 hover:z-30 rounded-[2px] active-squish"
      style={{
        transitionDelay: delay,
      }}
      aria-label={`View ${product.name_en}`}
    >
      <Tape color={index % 2 ? 'teal' : 'lilac'} className="hidden md:block -top-3.5 left-1/2 -translate-x-1/2 rotate-2 transition-transform group-hover:-translate-y-[2px]" />
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none mix-blend-multiply z-0"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <circle cx="50" cy="35" r="30" fill="none" stroke="#74B4C0" strokeWidth="0.5" strokeDasharray="2 4" />
        <line x1="20" y1="35" x2="80" y2="35" stroke="#74B4C0" strokeWidth="0.5" strokeDasharray="2 4" />
        <line x1="50" y1="5" x2="50" y2="65" stroke="#74B4C0" strokeWidth="0.5" strokeDasharray="2 4" />
        <path
          d="M 10 90 Q 50 80 90 90"
          fill="none"
          stroke="#2A2736"
          strokeWidth="0.5"
          strokeDasharray="1 2"
        />
      </svg>
      <div className="relative aspect-square md:aspect-[4/5] overflow-hidden z-10 md:bg-white md:border md:border-[#DCD5E6] md:p-1 md:shadow-sm rounded-[4px] md:rounded-none">
        <ViewTransition name={morph ? `plushie-${product.id}` : undefined} share="morph" default="none">
          <Image
          src={product.images[0]}
          alt={product.name_en}
          fill
          className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 45vw, (max-width: 768px) 50vw, 25vw"
        />
        </ViewTransition>
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-col gap-1 sm:gap-2 z-10">
          {product.featured && product.stock > 0 && (
            <div className="bg-[#D0C8E3] px-2 py-0.5 sm:px-3 sm:py-1 shadow-md rotate-[-4deg] border border-[#2A2736]/20">
              <span className="text-[11px] sm:text-[14px] font-handwriting font-bold text-[#2A2736]">
                Best Seller
              </span>
            </div>
          )}
          {product.stock > 0 && (
            <div className="bg-[#A9D9E0] px-2 py-0.5 sm:px-3 sm:py-1 shadow-md rotate-[2deg] border border-[#2A2736]/20">
              <span className="text-[11px] sm:text-[14px] font-handwriting font-bold text-[#2A2736]">
                Made to Order
              </span>
            </div>
          )}
          {product.stock === 0 && (
            <div className="bg-white/80 backdrop-blur px-2 py-0.5 sm:px-3 sm:py-1 shadow-md rotate-[-2deg] border border-[#2A2736]/20">
              <span className="text-[11px] sm:text-[14px] font-handwriting font-bold text-[#2A2736] line-through">
                Sold Out
              </span>
            </div>
          )}
        </div>
        <div className="absolute bottom-3 left-0 right-0 hidden md:flex justify-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 z-20 pointer-events-none">
          {onQuickView ? (
            <button
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                event.preventDefault();
                if (onQuickView) {
                  onQuickView(product);
                }
              }}
              aria-label={`Quick view of ${product.name_en}`}
              className="pointer-events-auto bg-white/95 px-3 py-[6px] rounded-[2px] text-[#2A2736] hover:text-kumo-terracotta shadow-[0_10px_20px_rgba(0,0,0,0.1)] flex items-center gap-1.5 transition-transform transform scale-95 group-hover:scale-100 border border-[#DCD5E6] will-change-transform"
            >
              <svg
                aria-hidden="true"
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span className="font-handwriting font-bold text-[13px] tracking-wide pt-[1px]">
                Sneak Peek
              </span>
            </button>
          ) : (
            <div
              aria-hidden="true"
              className="bg-white/95 px-3 py-[6px] rounded-[2px] text-[#2A2736] hover:text-kumo-terracotta shadow-[0_10px_20px_rgba(0,0,0,0.1)] flex items-center gap-1.5 transition-transform transform scale-95 group-hover:scale-100 border border-[#DCD5E6] will-change-transform"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span className="font-handwriting font-bold text-[13px] tracking-wide pt-[1px]">
                Sneak Peek
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 md:mt-6 flex flex-col relative z-10 items-center text-center flex-grow justify-between">
        <h3 className="font-display font-bold text-[17px] md:text-[19px] text-kumo-dark leading-snug border-b border-[#DCD5E6] pb-3 mb-3 w-full">
          {product.name_en}
        </h3>
        <div className="flex justify-between w-full px-1 mt-1 items-end mb-3">
          <div className="flex flex-col items-start">
            <span className="font-body font-bold text-kumo-dark/70 text-[12px] uppercase tracking-wider">
              Time
            </span>
            <span className="font-body font-bold text-kumo-dark text-[15px] leading-none mt-1">
              ~{hours}
              {' hrs'}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-body font-bold text-kumo-dark/70 text-[12px] uppercase tracking-wider">
              Price
            </span>
            <span className="font-display font-bold text-kumo-dark text-[24px] leading-none tracking-tight mt-1">
              ৳{product.price}
            </span>
          </div>
        </div>
        <div className="w-full mt-auto pt-2">
          <button
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (product.stock === 0) {
                toast.error('This item is currently out of stock!');
              } else {
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                  navigator.vibrate([15]);
                }
                addItem({
                  id: product.id,
                  slug: product.slug,
                  name: product.name_en,
                  price: product.price,
                  image: product.images[0],
                  quantity: 1,
                  ...(product.options?.sizes?.length
                    ? {
                        size: product.options.sizes[0],
                      }
                    : {}),
                  ...(product.options?.colors?.length
                    ? {
                        color: product.options.colors[0].name,
                        colorHex: product.options.colors[0].hex,
                      }
                    : {}),
                });
                toast.success(`Added "${product.name_en}" to your cart! ✦`, {
                  duration: 2500,
                  style: {
                    fontFamily: 'var(--font-handwriting)',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    backgroundColor: '#F6F4F9',
                    color: '#1A1826',
                    border: '1px solid #DCD5E6',
                  },
                });
              }
            }}
            disabled={product.stock === 0}
            className="w-full bg-[#6a5e95] text-white border-[1.5px] border-[#1A1826] font-display font-bold text-[13px] uppercase tracking-widest py-[10px] rounded-[8px] flex items-center justify-center transition-all duration-300 shadow-[3px_3px_0px_rgba(26,24,38,1)] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_rgba(26,24,38,1)] hover:bg-[#A196C9] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 active-squish"
          >
            {product.stock === 0 ? 'Sold Out' : 'Grab Yours'}
          </button>
        </div>
      </div>
      <div className="absolute top-1/2 -right-16 transform -translate-y-1/2 rotate-90 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none hidden lg:block">
        <span className="font-handwriting text-kumo-terracotta text-[14px] whitespace-nowrap">
          {'fig. '}
          {index + 1}
          {' - original pattern'}
        </span>
      </div>
    </CardLink>
  );
}
