'use client';

import { Tape } from '@/components/craft/Tape';
import { motion } from 'motion/react';

export function FaqClient() {
  return (
    <div className="relative min-h-screen bg-[#F6F4F9] overflow-hidden pt-[76px] md:pt-[60px] pb-24">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.15] z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container relative z-10 max-w-[800px] mx-auto px-4 md:px-0 flex flex-col items-center">
        <motion.div
          initial={{
            opacity: 0,
            y: 50,
          }}
          animate={{
            opacity: 1,
            y: 0,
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
          <div className="relative z-10 pl-[12px] md:pl-[60px]">
            <div className="mb-12">
              <h1 className="text-[40px] md:text-[54px] font-black text-kumo-dark leading-none tracking-tight font-handwriting">
                {'Questions & Answers'}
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
            <div className="space-y-10">
              {[
                {
                  q: 'How long does it take?',
                  a: "Usually 2-3 weeks. Everything is made entirely by hand, stitch by stitch. We don't use machines, and we refuse to rush art.",
                },
                {
                  q: 'Do you ship outside Dhaka?',
                  a: 'Yes! We ship all across Bangladesh via standard courier.',
                },
                {
                  q: 'Can I request a custom color?',
                  a: "Absolutely. DM us on Instagram or WhatsApp and we'll check our yarn stash. If we don't have it, we can source it for you.",
                },
                {
                  q: 'How do I clean my plushie?',
                  a: 'Spot clean only with a damp cloth and mild soap. Never put them in the washing machine - they get dizzy and lose their shape.',
                },
                {
                  q: 'Are the safety eyes safe for infants?',
                  a: 'Our plushies use plastic safety eyes which are secured tightly inside. However, for infants under 3 years old, we recommend choosing embroidered eyes for absolute safety. Contact us for custom embroidered eye options!',
                },
              ].map((item, index) => (
                <div key={index} className="border-b border-kumo-dark/10 pb-6 last:border-0 last:pb-0">
                  <h3 className="font-display font-extrabold text-[20px] md:text-[24px] text-kumo-dark mb-3 tracking-tight">
                    {'Q: '}
                    {item.q}
                  </h3>
                  <p className="font-body text-[#2A2736] text-[16px] md:text-[18px] leading-[1.7] font-medium pl-6 border-l-2 border-kumo-terracotta">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
