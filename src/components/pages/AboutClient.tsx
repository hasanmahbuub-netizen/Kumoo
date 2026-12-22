'use client';

import Image from 'next/image';
import { Tape } from '@/components/craft/Tape';
import Link from 'next/link';
import { motion } from 'motion/react';

export function AboutClient() {
  return (
    <div className="relative min-h-screen bg-[#F6F4F9] overflow-hidden pt-[76px] md:pt-[60px] pb-24">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.15] z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container relative z-10 max-w-[800px] mx-auto px-4 md:px-0">
        <motion.div
          initial={{
            opacity: 0,
            y: 50,
            rotate: -2,
          }}
          animate={{
            opacity: 1,
            y: 0,
            rotate: 0,
          }}
          transition={{
            duration: 0.8,
            type: 'spring',
          }}
          className="relative bg-[#EBE7F2] w-full min-h-[800px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#DCD5E6] px-5 pt-14 pb-12 md:px-14 md:pt-[72px] md:pb-14 lined-paper"
        >
          <div className="paper-grain" />
          <div className="absolute left-[30px] md:left-[50px] top-0 bottom-0 w-[1px] bg-kumo-terracotta/20 pointer-events-none" />
          <Tape color="lilac" className="-top-4 left-1/2 -translate-x-1/2 w-36! h-9! rotate-2" />
          <div className="relative z-10 pl-[12px] md:pl-[60px] font-body text-[#2A2736] text-[17px] md:text-[18px] leading-[1.8] font-medium">
            <div className="mb-12">
              <h1 className="text-[50px] md:text-[70px] font-black text-kumo-dark leading-none tracking-tight font-handwriting">
                Our Story.
              </h1>
              <svg
                aria-hidden="true"
                className="w-[190px] h-4 mt-2 text-kumo-terracotta/50"
                viewBox="0 0 200 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path d="M0 10 Q 50 0 100 10 T 200 10" strokeLinecap="round" />
              </svg>
            </div>
            <div className="space-y-8">
              <p>
                KUMO started as a quiet hobby in Dhaka, Bangladesh - a single crochet hook, a ball of premium
                chenille yarn, and a desire to create handmade artisan amigurumi plushies that feel both
                tangible and deeply meaningful.
              </p>
              <p>
                What began as custom crochet gifts for friends slowly grew into a boutique studio dedicated to
                luxury handcrafted crochet plushies, artisanal tote bags, and charming keychains.
              </p>
              <div className="my-12 relative w-full max-w-[300px] transform rotate-3 hover:rotate-0 transition-transform">
                <Tape color="teal" className="-top-3 -right-6 rotate-[32deg]" />
                <div className="bg-white p-3 pb-12 shadow-lg border border-[#DCD5E6]">
                  <div className="relative aspect-[3/4] bg-kumo-border/20 border border-[#DCD5E6] overflow-hidden">
                    <Image
                      src="/products/first-crochet.jpeg"
                      alt="The very first KUMO crochet plushie — a tiny blue octopus resting in an open palm"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 80vw, 300px"
                    />
                  </div>
                  <p className="absolute bottom-3 w-full left-0 text-center text-[16px] text-kumo-dark font-bold font-handwriting">
                    first plushie ever. 2023.
                  </p>
                </div>
              </div>
              <p>
                <span className="line-through decoration-kumo-terracotta decoration-[3px]">
                  mass production
                </span>
                <br />
                Every single crochet plushie is made entirely by hand. No machines, no factory line. Just
                deliberate patience, premium imported cloud-soft yarn, and countless hours of meticulous
                amigurumi artistry.
              </p>
              <div className="mt-16 mb-16">
                <h3 className="text-[28px] md:text-[32px] font-bold text-kumo-dark mb-6 font-display">
                  Studio Rules:
                </h3>
                <ul className="space-y-4">
                  <li className="flex gap-4 items-start">
                    <span className="text-kumo-terracotta text-[24px] leading-none">☑</span>
                    <span>Quality over speed - every stitch matters.</span>
                  </li>
                  <li className="flex gap-4 items-start">
                    <span className="text-kumo-terracotta text-[24px] leading-none">☑</span>
                    <span>Only the softest yarn - because you deserve cloud-level comfort.</span>
                  </li>
                  <li className="flex gap-4 items-start">
                    <span className="text-kumo-terracotta text-[24px] leading-none">☑</span>
                    <span>Handmade with heart - from our hands to yours.</span>
                  </li>
                </ul>
              </div>
              <div className="pt-12 mt-8 border-t-2 border-kumo-dark/10">
                <p className="text-[28px] md:text-[36px] mb-8 font-black text-kumo-dark font-handwriting transform -rotate-1">
                  Want to say hi?
                </p>
                <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start sm:items-center">
                  <Link
                    href="/shop"
                    className="relative inline-flex items-center justify-center px-10 py-5 bg-kumo-dark text-white font-display text-[18px] md:text-[22px] font-bold transform -rotate-2 hover:-translate-y-2 hover:rotate-0 transition-all shadow-[0_15px_30px_rgba(0,0,0,0.2)]"
                  >
                    <Tape color="lilac" className="-top-3 -left-4 rotate-6" />
                    Browse Our Collection →
                  </Link>
                  <a
                    href="https://wa.me/8801782656374"
                    className="relative inline-flex items-center justify-center px-10 py-5 bg-kumo-terracotta text-white font-display text-[18px] md:text-[22px] font-bold transform rotate-2 hover:-translate-y-2 hover:rotate-0 transition-all shadow-[0_15px_30px_rgba(116,180,192,0.3)]"
                  >
                    <Tape color="teal" className="-top-4 right-2 -rotate-6" />
                    Chat on WhatsApp →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
