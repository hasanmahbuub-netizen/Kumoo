'use client';

import Image from 'next/image';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#F6F4F9] relative overflow-hidden font-body pt-20 pb-32 md:pb-10 mt-16">
      <div
        className="absolute top-0 left-0 w-full h-[40px] bg-[#F6F4F9] z-20"
        style={{
          clipPath:
            'polygon(0% 100%, 5% 20%, 10% 80%, 15% 10%, 20% 90%, 25% 15%, 30% 85%, 35% 5%, 40% 95%, 45% 25%, 50% 80%, 55% 10%, 60% 90%, 65% 20%, 70% 85%, 75% 5%, 80% 95%, 85% 15%, 90% 80%, 95% 10%, 100% 100%, 100% 0%, 0% 0%)',
          transform: 'translateY(-100%)',
          boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.15]  z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container px-6 sm:px-12 relative z-10">
        <div className="relative min-h-[300px] w-full flex flex-col md:flex-row justify-between items-center md:items-start gap-10 md:gap-0">
          <div className="relative z-20 transform -rotate-2">
            <div className="bg-white text-kumo-dark p-6 px-10 shadow-[0_15px_40px_rgba(0,0,0,0.1)] border border-[#DCD5E6] transform rotate-3 flex flex-col items-center">
              <Image
                src="/logo-new.png"
                alt="KUMO Studio logo"
                width={130}
                height={130}
                className="h-[90px] md:h-[130px] w-auto object-contain mix-blend-multiply mb-3"
              />
              <p className="font-handwriting text-[22px] md:text-[26px] font-bold text-kumo-terracotta">
                Cute enough to keep forever.
              </p>
            </div>
            <Tape color="lilac" className="-top-4 -left-6 w-28! rotate-[-24deg]" />
          </div>
          <div className="relative w-full max-w-[400px] flex flex-col md:block h-auto md:h-[300px] items-center justify-center mt-12 md:mt-0">
            <div className="md:absolute md:top-0 md:left-0 bg-[#D0C8E3] p-6 md:p-8 shadow-md transform -rotate-3 md:-rotate-6 hover:rotate-0 hover:z-30 transition-all hover:scale-105 w-[240px] md:w-[260px] z-10 relative self-start md:self-auto ml-4 md:ml-0">
              <Tape className="-top-3.5 left-1/2 -translate-x-1/2 rotate-2" />
              <h4 className="font-handwriting font-bold text-[28px] text-kumo-dark border-b-2 border-kumo-dark/20 inline-block mb-2">
                Explore
              </h4>
              <ul className="font-handwriting text-[22px] text-kumo-dark space-y-1">
                <li>
                  <Link href="/shop?cat=plushies" className="hover:text-kumo-terracotta transition-colors">
                    → Plushies
                  </Link>
                </li>
                <li>
                  <Link href="/shop?cat=bags" className="hover:text-kumo-terracotta transition-colors">
                    → Bags
                  </Link>
                </li>
                <li>
                  <Link href="/custom" className="hover:text-kumo-terracotta transition-colors">
                    → Custom
                  </Link>
                </li>
              </ul>
            </div>
            <div className="md:absolute md:bottom-10 md:right-0 bg-[#A9D9E0] p-6 md:p-8 shadow-md transform rotate-4 md:rotate-4 hover:rotate-0 hover:z-30 transition-all hover:scale-105 w-[240px] md:w-[260px] -mt-8 md:mt-0 self-end md:self-auto mr-4 md:mr-0 z-20 relative">
              <Tape className="-top-3.5 left-1/2 -translate-x-1/2 -rotate-2" />
              <h4 className="font-handwriting font-bold text-[28px] text-kumo-dark border-b-2 border-kumo-dark/20 inline-block mb-2">
                Studio
              </h4>
              <ul className="font-handwriting text-[22px] text-kumo-dark space-y-1">
                <li>
                  <Link href="/about" className="hover:text-kumo-terracotta transition-colors">
                    → Our Story
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-kumo-terracotta transition-colors">
                    → FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="hover:text-kumo-terracotta transition-colors">
                    → Shipping
                  </Link>
                </li>
              </ul>
            </div>
            <svg
              aria-hidden="true"
              className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 text-kumo-terracotta opacity-30 mix-blend-multiply"
              viewBox="0 0 100 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20 50 Q 50 10 80 50 T 20 50" strokeLinecap="round" />
              <circle cx="40" cy="45" r="3" fill="currentColor" />
              <circle cx="60" cy="45" r="3" fill="currentColor" />
            </svg>
          </div>
          <div className="relative z-20">
            <div className="bg-white p-8 md:p-10 shadow-lg border border-[#DCD5E6] transform rotate-3 flex flex-col items-center">
              <div className="w-5 h-5 rounded-full bg-kumo-canvas shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] mb-6" />
              <h4 className="font-handwriting font-bold text-[32px] text-kumo-dark mb-6">Find Us</h4>
              <div className="flex gap-4">
                <a
                  href="https://www.instagram.com/kumoo_04"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-14 h-14 rounded-full border-2 border-kumo-dark flex items-center justify-center text-kumo-dark hover:bg-kumo-dark hover:text-white transition-colors group"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm7.846-10.405a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z" />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/kumoo04"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-14 h-14 rounded-full border-2 border-kumo-dark flex items-center justify-center text-kumo-dark hover:bg-kumo-dark hover:text-white transition-colors group"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center pt-8 mt-4 relative z-20 text-center">
          <p className="font-handwriting text-[24px] text-kumo-dark opacity-60">
            {'handmade in Dhaka. © '}
            {new Date().getFullYear()}
            {' KUMO.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
