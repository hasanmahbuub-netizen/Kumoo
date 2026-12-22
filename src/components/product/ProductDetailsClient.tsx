'use client';

import type { Product, ProductColor } from '@/lib/types';
import { useCallback, useEffect, useRef, useState, ViewTransition } from 'react';
import Image from 'next/image';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import { toast } from 'sonner';
import { useCartStore } from '@/store/cart';
import { DELIVERY_ZONES } from '@/lib/delivery';
import { ProductCard } from '@/components/product/ProductCard';
import { PeekSheet } from '@/components/product/PeekSheet';

const FALLBACK_IMAGE = '/mascot.jpeg';
function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [sources, setSources] = useState(images && images.length > 0 ? images : [FALLBACK_IMAGE]);
  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({
    x: 50,
    y: 50,
  });
  const [paused, setPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count = sources.length;
  const hasMultiple = count > 1;
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const t = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener('change', t);
    return () => query.removeEventListener('change', t);
  }, []);
  const startAutoplay = useCallback(() => {
    !hasMultiple ||
      paused ||
      reducedMotion ||
      (intervalRef.current = setInterval(() => {
        setCurrent((prev) => (prev + 1) % count);
      }, 4e3));
  }, [hasMultiple, paused, reducedMotion, count]);
  const stopAutoplay = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);
  useEffect(() => (startAutoplay(), () => stopAutoplay()), [startAutoplay, stopAutoplay]);
  useEffect(() => {
    if (scrollerRef.current) {
      const e = scrollerRef.current;
      const t = current * e.clientWidth;
      e.scrollTo({
        left: t,
        behavior: 'smooth',
      });
    }
  }, [current]);
  const goTo = (e: number) => {
    setCurrent(e);
    stopAutoplay();
    setPaused(true);
    if (resumeRef.current) {
      clearTimeout(resumeRef.current);
    }
    resumeRef.current = setTimeout(() => setPaused(false), 8e3);
  };
  useEffect(
    () => () => {
      if (resumeRef.current) {
        clearTimeout(resumeRef.current);
      }
    },
    [],
  );
  return (
    <>
      <div
        className="relative group w-full"
        onMouseEnter={() => {
          stopAutoplay();
          setPaused(true);
        }}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          ref={scrollerRef}
          className="relative aspect-[4/5] rounded-[28px] overflow-hidden shadow-tactile flex overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {sources.map((item, index) => (
            <div
              key={index}
              className="relative min-w-full h-full snap-start flex items-center justify-center transition-transform duration-500"
            >
              <div className="relative w-full h-full cursor-zoom-in" onClick={() => setLightboxOpen(true)}>
                <Image
                  src={item}
                  alt={`${alt} - view ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-cover transition-transform duration-700 ease-in-out"
                  preload={index === 0}
                  onError={() => {
                    const e = [...sources];
                    e[index] = FALLBACK_IMAGE;
                    setSources(e);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        {hasMultiple && (
          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2 z-10 pointer-events-none">
            {sources.map((item, index) => (
              <button
                key={index}
                onClick={(event) => {
                  event.stopPropagation();
                  goTo(index);
                }}
                className={`w-2 h-2 rounded-full transition-all duration-300 pointer-events-auto ${index === current ? 'bg-melon scale-125 shadow-sm' : 'bg-white/40 border border-kumo-dark/10 hover:bg-white/60'}`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
      {hasMultiple && (
        <div className="flex gap-4 mt-6 overflow-x-auto no-scrollbar pb-2">
          {sources.map((item, index) => (
            <button
              key={index}
              onClick={() => goTo(index)}
              className={`relative w-20 h-20 flex-shrink-0 rounded-[12px] overflow-hidden border-2 transition-all duration-300 ${index === current ? 'border-melon shadow-sm' : 'border-border/50 opacity-60 hover:opacity-100'}`}
            >
              <Image
                src={item}
                alt={`${alt} thumbnail ${index + 1}`}
                fill
                sizes="80px"
                className="object-cover"
                onError={() => {
                  const e = [...sources];
                  e[index] = FALLBACK_IMAGE;
                  setSources(e);
                }}
              />
            </button>
          ))}
        </div>
      )}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image zoom"
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center cursor-zoom-out"
          onClick={() => setLightboxOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setLightboxOpen(false);
            }
            if (event.key === 'Tab') {
              const t = event.currentTarget.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
              );
              if (t.length === 0) return;
              const s = t[0];
              const a = t[t.length - 1];
              if (event.shiftKey && document.activeElement === s) {
                event.preventDefault();
                a.focus();
              } else {
                event.shiftKey || document.activeElement !== a || (event.preventDefault(), s.focus());
              }
            }
          }}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-[100]"
            aria-label="Close zoom"
            autoFocus
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <div
            className="relative w-[90vw] h-[90vh] cursor-crosshair"
            onMouseMove={(event) => {
              const t = event.currentTarget.getBoundingClientRect();
              setZoomOrigin({
                x: ((event.clientX - t.left) / t.width) * 100,
                y: ((event.clientY - t.top) / t.height) * 100,
              });
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-full h-full overflow-hidden rounded-[28px] border-[1.5px] border-white/20">
              <Image
                src={sources[current]}
                alt="Zoomed view"
                fill
                unoptimized
                className="object-cover transition-transform duration-75 ease-out"
                style={{
                  transform: 'scale(2.5)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />
            </div>
          </div>
          {hasMultiple && (
            <>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  goTo((current - 1 + count) % count);
                }}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-[100]"
                aria-label="Previous"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  goTo((current + 1) % count);
                }}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-[100]"
                aria-label="Next"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </>
          )}
          {hasMultiple && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-[100]">
              {sources.map((item, index) => (
                <button
                  key={index}
                  onClick={(event) => {
                    event.stopPropagation();
                    goTo(index);
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${index === current ? 'bg-white scale-110' : 'bg-white/40 hover:bg-white/60'}`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
const NOUNS: Record<string, string> = { plushies: 'plushie', bags: 'bag', accessories: 'accessory' };

function StudioNotes({ product }: { product: Product }) {
  return product ? (
    <section className="py-20 relative">
      <div className="layout-container max-w-4xl relative z-10">
        <div className="relative -rotate-[0.6deg]">
          <div className="punched-sheet absolute inset-0" aria-hidden="true" />
          <Tape color="teal" className="-top-4 right-[12%] w-28! rotate-3" />
          <div className="relative pl-[64px] sm:pl-[92px] pr-6 sm:pr-[56px] pt-12 pb-12">
            <div className="mb-8">
              <span
                style={{
                  fontFamily: 'var(--font-handwriting)',
                }}
                className="text-3xl text-kumo-terracotta block mb-2 -rotate-1"
              >
                Studio Notes:
              </span>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-kumo-dark">
                {`The story behind this ${NOUNS[product.category] ?? 'piece'}.`}
              </h3>
            </div>
            <div
              className="note-lines text-[17px] sm:text-lg leading-[40px] text-kumo-dark/80 font-medium"
            >
              <p>
                {'Every '}
                <strong className="text-kumo-dark bg-rose/20 px-1 rounded-sm">{product.name_en}</strong>
                {
                  ' starts as a simple thought and a spool of soft yarn. We wanted to create a companion that is not only satisfyingly squishy, but brings a little touch of joy to your space.'
                }
              </p>
              <p>
                The tension of each stitch is carefully balanced to ensure durability while keeping it
                cloud-soft to the touch. Whether it sits on your desk, rides along on your bag, or guards your
                bed, it is made to keep you company for a long time.
              </p>
              <p>
                Sourced from premium chenille yarn and handmade stitch-by-stitch right here in Dhaka, no two
                are ever exactly the same. That small difference is what makes your companion uniquely yours -
                and cute enough to keep forever.
              </p>
            </div>
            <div className="mt-12 text-right">
              <span
                style={{
                  fontFamily: 'var(--font-handwriting)',
                }}
                className="text-2xl text-kumo-dark block -rotate-3 mr-4"
              >
                Crafted with love 💖
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  ) : null;
}
export function ProductDetailsClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const addItem = useCartStore((state) => state.addItem);
  const [justAdded, setJustAdded] = useState(false);
  const [peekProduct, setPeekProduct] = useState<Product | null>(null);
  const [peekOpen, setPeekOpen] = useState(false);
  const openPeek = (e: Product) => {
    setPeekProduct(e);
    setPeekOpen(true);
  };
  const hasSizes = product.options?.sizes && product.options.sizes.length > 0;
  const hasColors = product.options?.colors && product.options.colors.length > 0;
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    hasSizes ? product.options!.sizes[0] : undefined,
  );
  const [selectedColor, setSelectedColor] = useState<ProductColor | undefined>(
    hasColors ? product.options!.colors[0] : undefined,
  );
  const [quantity, setQuantity] = useState(1);
  const changeQuantity = (e: number) => {
    setQuantity((prev) => Math.max(1, prev + e));
  };
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setShowStickyBar(!e.isIntersecting), {
      threshold: 0,
    });
    if (ctaRef.current) {
      observer.observe(ctaRef.current);
    }
    return () => observer.disconnect();
  }, []);
  const handleAddToCart = () => {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name_en,
      price: product.price,
      image: product.images[0],
      quantity,
      size: selectedSize,
      color: selectedColor?.name,
      colorHex: selectedColor?.hex,
    });
    setJustAdded(true);
    toast.success(`Added ${quantity} \xd7 "${product.name_en}" to your cart! ✦`, {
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
    setTimeout(() => {
      setJustAdded(false);
    }, 800);
  };
  return (
    <div className="relative min-h-screen bg-[#F6F4F9] overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.15] z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container relative z-10 max-w-5xl px-4 sm:px-6 pt-28 sm:pt-36 pb-32">
        <nav className="mb-8 pt-0">
          <Link
            href="/shop"
            className="text-[14px] font-body font-semibold tracking-wider text-kumo-dark/70 hover:text-kumo-dark transition-colors flex items-center gap-2 w-max"
          >
            ← Back to Shop
          </Link>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-24 items-start">
          <div className="w-full lg:max-w-[420px] mx-auto">
            <ViewTransition name={`plushie-${product.id}`} share="morph" default="none">
              <div className="relative">
                <ImageGallery images={product.images} alt={product.name_en} />
              </div>
            </ViewTransition>
          </div>
          <div className="relative w-full lg:max-w-[500px]">
            <Tape color="lilac" className="-top-3.5 left-1/2 -translate-x-1/2 w-28! rotate-2" />
            <div className="bg-[#EBE7F2] p-6 sm:p-10 shadow-[0_15px_30px_rgba(0,0,0,0.08)] border border-[#DCD5E6] lined-paper rounded-[2px] relative overflow-hidden flex flex-col pt-8 w-full h-full">
              <svg
                aria-hidden="true"
                className="absolute inset-0 w-full h-full opacity-20 pointer-events-none mix-blend-multiply z-0"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <circle
                  cx="80"
                  cy="20"
                  r="30"
                  fill="none"
                  stroke="#74B4C0"
                  strokeWidth="0.5"
                  strokeDasharray="2 4"
                />
                <line
                  x1="50"
                  y1="20"
                  x2="100"
                  y2="20"
                  stroke="#74B4C0"
                  strokeWidth="0.5"
                  strokeDasharray="2 4"
                />
              </svg>
              <div className="relative z-10 flex flex-col h-full">
                <div className="mb-6 border-b border-kumo-dark/20 pb-4 inline-block">
                  <h1 className="font-handwriting font-bold text-[clamp(28px,8vw,42px)] text-kumo-dark leading-[1.1] mb-2 tracking-tight">
                    {product.name_en}
                  </h1>
                  <p className="text-[clamp(22px,6vw,26px)] font-display font-bold text-kumo-terracotta">
                    ৳{product.price}
                  </p>
                </div>
                <div className="mb-4">
                  <p className="text-[17px] text-[#2A2736] leading-relaxed max-w-prose font-medium font-display">
                    {product.description_en ||
                      'A lovingly handmade plush companion designed to bring a little extra warmth into your daily life. Crocheted stitch-by-stitch using premium, cloud-soft sustainable yarn.'}
                  </p>
                </div>
                <div className="mb-8 transform rotate-1">
                  <span
                    className={`text-[14px] font-display uppercase tracking-wider font-extrabold ${product.stock > 0 ? 'text-[#226b40]' : 'text-kumo-terracotta'}`}
                  >
                    {product.stock > 0 ? '✓ Available - made to order' : '× Sold out - check back soon'}
                  </span>
                </div>
                {(hasColors || hasSizes) && (
                  <div className="space-y-4 mb-6">
                    {hasColors && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-widest text-kumo-dark/70">
                            Color
                          </span>
                          <span className="text-[13px] font-medium text-kumo-dark/80">
                            {selectedColor?.name}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {product.options!.colors.map((item, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedColor(item)}
                              className={`w-[32px] h-[32px] rounded-full border-2 transition-all duration-300 ${selectedColor?.name === item.name ? 'border-kumo-dark ring-2 ring-charcoal/20 scale-110 shadow-sm z-10' : 'border-white ring-1 ring-border shadow-sm hover:scale-110'}`}
                              style={{
                                backgroundColor: item.hex,
                              }}
                              aria-label={`Select ${item.name} color`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    {hasSizes && (
                      <div>
                        <span className="text-[12px] font-display font-bold uppercase tracking-wider text-kumo-dark/70 mb-2 block">
                          Pick Size
                        </span>
                        <div className="flex gap-3">
                          {product.options!.sizes.map((item, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedSize(item)}
                              className={`px-5 py-2 rounded-[2px] border-2 text-[13px] font-display font-bold uppercase tracking-wider transition-all duration-300 ${selectedSize === item ? 'border-[#2A2736] text-[#2A2736] bg-[#2A2736]/5 shadow-sm transform -rotate-2' : 'border-[#DCD5E6] text-kumo-dark/70 hover:border-[#2A2736]/50 hover:text-[#2A2736]'}`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div
                  ref={ctaRef}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 mt-auto pt-6 border-t border-kumo-dark/10 relative z-30"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-2 bg-[#F6F4F9] border-[2px] border-kumo-dark px-3 py-1 shadow-sm transform sm:rotate-1 w-full sm:w-max">
                    <button
                      onClick={() => changeQuantity(-1)}
                      aria-label={`Decrease quantity to ${Math.max(1, quantity - 1)}`}
                      className="w-8 h-8 flex items-center justify-center text-kumo-dark/70 hover:text-kumo-dark font-bold text-[20px] transition-colors"
                    >
                      −
                    </button>
                    <span
                      aria-live="polite"
                      className="w-8 text-center font-display font-bold text-kumo-dark text-[18px]"
                    >
                      {quantity}
                    </span>
                    <button
                      onClick={() => changeQuantity(1)}
                      aria-label={`Increase quantity to ${quantity + 1}`}
                      className="w-8 h-8 flex items-center justify-center text-kumo-dark/70 hover:text-kumo-dark font-bold text-[20px] transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className={`w-full sm:flex-1 bg-[#6a5e95] text-white border-[2px] border-kumo-dark font-display font-bold text-[17px] py-3 rounded-[16px] transition-all duration-300 hover:bg-[#A196C9] flex items-center justify-center shadow-[4px_4px_0px_rgba(26,24,38,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_rgba(26,24,38,1)] disabled:opacity-50 disabled:cursor-not-allowed transform -rotate-1 ${justAdded ? '!bg-mint !text-kumo-dark' : ''}`}
                  >
                    {product.stock === 0 ? 'Sold Out' : justAdded ? 'Added ✓' : 'Add to Cart'}
                  </button>
                </div>
                <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-kumo-dark/10 font-handwriting">
                  <div className="flex items-center gap-8 text-[15px] text-kumo-dark/70 tracking-wide font-medium">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-kumo-dark">DHAKA</span>
                      <span className="font-display font-bold text-[14px]">
                        {DELIVERY_ZONES.inside.fee}
                        {' ৳'}
                      </span>
                    </div>
                    <div className="w-1 h-1 rounded-full bg-kumo-dark/30" />
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-kumo-dark">OUTSIDE</span>
                      <span className="font-display font-bold text-[14px]">
                        {DELIVERY_ZONES.outside.fee}
                        {' ৳'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[16px] text-kumo-dark/75 font-medium h-4">
                    {'📦 Delivery takes '}
                    <span className="font-display font-bold text-kumo-terracotta text-[15px]">
                      {DELIVERY_ZONES.inside.eta}
                    </span>
                    {' (Dhaka)'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 mt-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-kumo-dark/20 text-[13px] font-handwriting font-bold text-[#2A2736] shadow-sm transform -rotate-1">
                    🧶 Handmade
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-kumo-dark/20 text-[13px] font-handwriting font-bold text-[#2A2736] shadow-sm transform rotate-1">
                    🌿 Sustainable Yarn
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-20 sm:mt-24">
          <StudioNotes product={product} />
        </div>
        {relatedProducts.length > 0 && (
          <div className="mt-32 pt-16 border-t border-border/60">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-kumo-dark mb-3">
                  You May Also Like ✿
                </h2>
                <p className="font-body text-kumo-dark/75 text-base max-w-sm font-medium">
                  Handpicked companions that pair perfectly with this piece.
                </p>
              </div>
              <Link
                href={`/shop?cat=${product.category}`}
                className="font-display font-bold text-xs uppercase tracking-widest text-kumo-dark/75 hover:text-kumo-dark transition-colors"
              >
                View Similar
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} morph onQuickView={openPeek} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div
        className={`fixed bottom-0 left-0 right-0 z-[100] lg:hidden transition-transform duration-300 ${showStickyBar ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="bg-white/90 backdrop-blur-xl border-t border-border/60 px-4 py-3 flex items-center gap-3 safe-area-bottom">
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-[15px] text-kumo-dark truncate">{product.name_en}</p>
            <p className="text-melon font-display font-bold text-[14px]">৳{product.price}</p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`bg-[#6a5e95] text-white border-[1.5px] border-kumo-dark px-6 py-3 font-display font-bold text-[14px] uppercase tracking-wider rounded-[12px] shrink-0 shadow-[2px_2px_0px_rgba(26,24,38,1)] ${justAdded ? '!bg-mint !text-kumo-dark' : ''}`}
          >
            {product.stock === 0 ? 'Sold Out' : justAdded ? 'Added ✓' : 'Add to Cart'}
          </button>
        </div>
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
