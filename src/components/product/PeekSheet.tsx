'use client';

import type { Product } from '@/lib/types';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCartStore } from '@/store/cart';

export function PeekSheet({
  product,
  isOpen,
  onClose,
}: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const sheetRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    setAdded(false);
    onClose();
  }, [onClose]);
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      lastFocused.current = document.activeElement as HTMLElement | null;
      requestAnimationFrame(() => {
        const e = sheetRef.current?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        e?.focus();
      });
    } else {
      document.body.style.overflow = '';
      if (lastFocused.current) {
        lastFocused.current.focus();
        lastFocused.current = null;
      }
    }
    const e = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return void close();
      if (e.key === 'Tab' && sheetRef.current) {
        const t = sheetRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (t.length === 0) return;
        const s = t[0];
        const a = t[t.length - 1];
        if (e.shiftKey && document.activeElement === s) {
          e.preventDefault();
          a.focus();
        } else {
          e.shiftKey || document.activeElement !== a || (e.preventDefault(), s.focus());
        }
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', e);
    }
    return () => document.removeEventListener('keydown', e);
  }, [isOpen, close]);
  return (
    <AnimatePresence>
      {isOpen && product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="peek-sheet-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
        >
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            onClick={close}
            className="absolute inset-0 bg-[#F6F4F9]/60 backdrop-blur-md cursor-pointer"
          />
          <motion.div
            initial={{
              opacity: 0,
              y: -100,
              rotate: -15,
              scale: 0.8,
            }}
            animate={{
              opacity: 1,
              y: 0,
              rotate: 2,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 100,
              rotate: 10,
              scale: 0.8,
            }}
            transition={{
              type: 'spring',
              damping: 15,
              stiffness: 100,
            }}
            className="relative w-full max-w-[750px] pointer-events-auto"
          >
            <Tape color="teal" className="-top-5 left-1/2 -translate-x-1/2 w-36! h-9! rotate-2" />
            <div
              ref={sheetRef}
              className="bg-[#EBE7F2] rounded-sm shadow-[0_40px_80px_rgba(0,0,0,0.2)] border border-[#DCD5E6] relative z-10 overflow-hidden lined-paper"
            >
              <div className="paper-grain" />
              <div className="absolute left-[40px] top-0 bottom-0 w-[1px] bg-kumo-terracotta/20 pointer-events-none" />
              <div className="relative z-10 py-10 px-5 sm:pl-6 sm:pr-10 flex flex-col md:flex-row gap-[28px] md:gap-[36px] items-start">
                <button
                  onClick={close}
                  aria-label="Close"
                  className="absolute top-4 right-6 text-kumo-dark hover:text-kumo-terracotta transition-colors"
                >
                  <span className="font-handwriting text-3xl font-bold">×</span>
                </button>
                <div className="w-[86%] max-w-[300px] md:w-[290px] shrink-0 bg-white p-3 pb-10 shadow-lg transform -rotate-3 relative group mx-auto md:mx-0">
                  <div className="relative aspect-square bg-kumo-border/20 border border-[#DCD5E6]">
                    <Image
                      src={product.images[0]}
                      alt={product.name_en}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 320px, 320px"
                    />
                  </div>
                  <p className="absolute bottom-3 w-full left-0 text-center font-handwriting text-kumo-dark font-bold text-[18px]">
                    ৳{product.price}
                  </p>
                </div>
                <div className="flex-1 font-handwriting">
                  <h2
                    id="peek-sheet-title"
                    className="text-[36px] sm:text-[42px] font-black leading-none text-kumo-dark tracking-tight mb-4"
                  >
                    {product.name_en}
                  </h2>
                  <p className="text-[18px] text-[#2A2736] leading-relaxed mb-6 font-medium font-body">
                    {product.description_en}
                  </p>
                  <div className="mb-8 transform rotate-1">
                    <span
                      className={`text-[13px] font-display uppercase tracking-wider font-extrabold ${product.stock > 0 ? 'text-[#226b40]' : 'text-kumo-terracotta'}`}
                    >
                      {product.stock > 0 ? '✓ Available - made to order' : '× Sold out - check back soon'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-4">
                    <button
                      onClick={() => {
                        if (product) {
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
                          setAdded(true);
                          setTimeout(() => setAdded(false), 800);
                        }
                      }}
                      disabled={product.stock === 0}
                      className="relative w-full py-4 px-6 group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div
                        className={`absolute inset-0 border-2 ${product.stock === 0 ? 'border-[#DCD5E6] bg-[#F6F4F9]' : added ? 'border-[#226b40] bg-[#226b40]/10' : 'border-[#1A1826] bg-kumo-dark hover:bg-kumo-terracotta hover:border-kumo-terracotta'} transform rotate-1 group-hover:rotate-0 transition-all duration-300 shadow-sm`}
                      />
                      <span
                        className={`relative z-10 font-display text-[14px] font-bold uppercase tracking-wider ${product.stock === 0 ? 'text-kumo-dark/40' : added ? 'text-kumo-dark' : 'text-white'}`}
                      >
                        {product.stock === 0 ? 'Sold Out' : added ? 'Added ✓' : 'Add to Cart'}
                      </span>
                    </button>
                    <Link
                      href={`/shop/${product.slug}`}
                      onClick={close}
                      className="text-center font-body text-[13px] font-bold uppercase tracking-wider text-kumo-dark hover:text-kumo-terracotta underline decoration-2 underline-offset-4 mt-2"
                    >
                      Read Full Story →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
