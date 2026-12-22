'use client';

import { useEffect, useState } from 'react';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { usePastHero } from '@/lib/use-past-hero';
import { useCartStore } from '@/store/cart';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const shown = usePastHero() || menuOpen;
  const cartCount = useCartStore((state) => state.getCartCount());
  useEffect(() => {
    setMounted(true);
    const e = () => setScrolled(window.scrollY > 20);
    e();
    window.addEventListener('scroll', e, { passive: true });
    return () => window.removeEventListener('scroll', e);
  }, []);
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  useEffect(
    () => (
      menuOpen ? (document.body.style.overflow = 'hidden') : (document.body.style.overflow = ''),
      () => {
        document.body.style.overflow = '';
      }
    ),
    [menuOpen],
  );
  useEffect(() => {
    if (!menuOpen) return;
    const e = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', e);
    return () => document.removeEventListener('keydown', e);
  }, [menuOpen]);
  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-[100] pointer-events-none px-4 sm:px-12 py-4 md:py-6 flex justify-between items-start transition-all duration-300 ${shown ? '' : '-translate-y-[130%] invisible'} ${scrolled ? 'max-md:bg-[#F6F4F9] max-md:shadow-sm max-md:pb-4 max-md:pt-3' : ''}`}
      >
        <Link
          href="/"
          className="pointer-events-auto flex items-center justify-center group transition-transform duration-300 hover:rotate-[-2deg] hover:scale-105"
        >
          <Image
            src="/logo-new.png"
            alt="KUMO Studio logo"
            width={95}
            height={95}
            className="h-[60px] sm:h-[95px] w-auto object-contain mix-blend-multiply"
            preload
          />
        </Link>
        <div className="flex items-start gap-3 sm:gap-8 pointer-events-auto scale-[0.90] sm:scale-100 origin-top-right mt-[-4px] sm:mt-0">
          <Link
            href="/cart"
            aria-label={`View cart${mounted && cartCount > 0 ? `, ${cartCount} item${cartCount === 1 ? '' : 's'}` : ''}`}
            className="relative group"
          >
            <div className="absolute -top-6 sm:-top-12 left-1/2 w-[2px] h-6 sm:h-12 bg-kumo-dark/20 group-hover:bg-kumo-terracotta/40 transition-colors" />
            <div className="bg-[#EBE7F2] px-4 sm:px-5 py-2 sm:py-3 border border-[#DCD5E6] shadow-[2px_4px_10px_rgba(0,0,0,0.1)] transform rotate-2 group-hover:rotate-[-2deg] transition-all origin-top flex items-center gap-1.5 sm:gap-2">
              <span className="font-display font-bold text-kumo-dark text-[20px] sm:text-[24px]">Cart</span>
              {mounted && cartCount > 0 && (
                <span className="w-5 h-5 sm:w-6 sm:h-6 bg-kumo-terracotta text-white rounded-full flex items-center justify-center text-[12px] sm:text-[14px] font-bold">
                  {cartCount}
                </span>
              )}
            </div>
          </Link>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="relative group focus:outline-none"
          >
            <div className="absolute -top-6 sm:-top-12 left-1/2 w-[2px] h-6 sm:h-12 bg-kumo-terracotta group-hover:h-8 sm:group-hover:h-16 transition-all duration-300" />
            <div className="bg-kumo-terracotta text-white px-5 sm:px-6 py-2 sm:py-3 shadow-[2px_4px_12px_rgba(116,180,192,0.3)] transform -rotate-3 group-hover:rotate-2 transition-all origin-top mt-0 group-hover:mt-2 sm:group-hover:mt-4">
              <span className="font-display font-bold text-[20px] sm:text-[24px] tracking-wide">
                {menuOpen ? 'Close' : 'Menu'}
              </span>
            </div>
          </button>
        </div>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[90] pointer-events-auto">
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
              className="absolute inset-0 bg-[#F6F4F9]/80 backdrop-blur-md"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute top-0 right-[15vw] sm:right-[20vw] h-full w-[2px]">
              <motion.svg
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-[100px] overflow-visible pointer-events-none"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M50,0 Q60,200 40,400 T50,800 T60,1200"
                  fill="none"
                  stroke="#74B4C0"
                  strokeWidth="3"
                  initial={{
                    pathLength: 0,
                  }}
                  animate={{
                    pathLength: 1,
                  }}
                  exit={{
                    pathLength: 0,
                  }}
                  transition={{
                    duration: 0.3,
                    ease: 'easeOut',
                  }}
                />
              </motion.svg>
              <div className="absolute top-[20vh] sm:top-[22vh] w-[180px] sm:w-[260px] -left-[90px] sm:-left-[130px] flex flex-col items-center gap-4 sm:gap-6">
                {[
                  {
                    href: '/',
                    label: 'Home',
                  },
                  {
                    href: '/shop',
                    label: 'Shop',
                  },
                  {
                    href: '/about',
                    label: 'About',
                  },
                  {
                    href: '/custom',
                    label: 'Custom',
                  },
                  {
                    href: '/contact',
                    label: 'Contact',
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{
                      opacity: 0,
                      y: -50,
                      rotate: index % 2 == 0 ? 15 : -15,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotate: index % 2 == 0 ? -2 : 3,
                    }}
                    exit={{
                      opacity: 0,
                      y: -20,
                      transition: {
                        duration: 0.2,
                      },
                    }}
                    transition={{
                      duration: 0.3,
                      delay: 0.04 * index,
                      type: 'spring',
                      stiffness: 260,
                      damping: 20,
                    }}
                    className="relative"
                  >
                    <Tape color={index % 2 ? 'teal' : 'lilac'} className="-top-3 left-1/2 -translate-x-1/2 w-14! h-6! -rotate-6" />
                    <Link
                      href={item.href}
                      className="block bg-white px-6 py-2 sm:px-6 sm:py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-[#DCD5E6] relative z-10 transition-transform hover:scale-110 hover:rotate-0 origin-top"
                    >
                      <span
                        className={`font-display text-[20px] sm:text-[24px] font-bold tracking-tight uppercase ${pathname === item.href ? 'text-kumo-terracotta' : 'text-kumo-dark'}`}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
