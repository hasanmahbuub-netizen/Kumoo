'use client';

import { Tape } from '@/components/craft/Tape';
import { motion } from 'motion/react';

export function ContactClient() {
  return (
    <div className="relative min-h-screen bg-[#F6F4F9] overflow-hidden pt-[76px] md:pt-[60px] pb-24">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.15] z-0"
        style={{
          backgroundImage: 'url("/textures/cream-paper.png")',
        }}
      />
      <div className="layout-container relative z-10 max-w-[800px] mx-auto px-4 md:px-0 flex flex-col md:flex-row gap-8">
        <motion.div
          initial={{
            opacity: 0,
            x: -50,
            rotate: -2,
          }}
          animate={{
            opacity: 1,
            x: 0,
            rotate: 1,
          }}
          transition={{
            duration: 0.8,
            type: 'spring',
          }}
          className="relative bg-[#EBE7F2] flex-1 min-h-[550px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-[#DCD5E6] pl-10 pr-6 pt-10 pb-10 md:p-12 lined-paper"
        >
          <div className="paper-grain" />
          <div className="absolute left-[24px] md:left-[40px] top-0 bottom-0 w-[1px] bg-kumo-terracotta/20 pointer-events-none" />
          <Tape color="teal" className="-top-4 left-4 w-28! h-9! -rotate-6" />
          <div className="relative z-10 pl-0 md:pl-[24px]">
            <h1 className="text-[36px] sm:text-[44px] md:text-[50px] font-black text-kumo-dark leading-none tracking-tight mb-6 sm:mb-8 font-handwriting">
              Say Hello!
            </h1>
            <div className="space-y-6 sm:space-y-8 text-[17px] sm:text-[19px] md:text-[20px] text-[#2A2736] font-body font-medium leading-[1.7]">
              <p>
                Got a question? A custom request? Or just want to show us your new plushie in its forever
                home?
              </p>
              <div className="p-4 sm:p-6 border-2 border-kumo-dark/20 rounded-sm transform rotate-1">
                <p className="text-kumo-terracotta font-display font-bold text-[20px] sm:text-[24px] mb-1 sm:mb-2">
                  The fastest way:
                </p>
                <a
                  href="https://wa.me/8801782656374"
                  className="text-[16px] sm:text-[18px] text-kumo-dark hover:text-kumo-terracotta font-bold underline decoration-2 underline-offset-4 break-words"
                >
                  → Drop a message on WhatsApp
                </a>
              </div>
              <div className="pt-2 sm:pt-4">
                <p className="text-[16px] sm:text-[18px] opacity-70 mb-2 font-display font-bold">
                  Or find us here:
                </p>
                <ul className="space-y-2 text-[16px] sm:text-[18px]">
                  <li>
                    <a
                      href="https://www.instagram.com/kumoo_04"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-kumo-terracotta font-medium"
                    >
                      → Instagram: @kumoo_04
                    </a>
                  </li>
                  <li>
                    <a href="mailto:hello@kumoo.shop" className="hover:text-kumo-terracotta font-medium">
                      → Email: hello@kumoo.shop
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.facebook.com/kumoo04"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-kumo-terracotta font-medium"
                    >
                      → Facebook: @kumoo04
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{
            opacity: 0,
            x: 50,
            rotate: 10,
          }}
          animate={{
            opacity: 1,
            x: 0,
            rotate: 6,
          }}
          transition={{
            duration: 0.8,
            type: 'spring',
            delay: 0.2,
          }}
          className="hidden md:block relative w-[250px] h-max bg-white p-4 pb-16 shadow-[0_20px_40px_rgba(0,0,0,0.15)] border border-[#DCD5E6] mt-20"
        >
          <Tape color="teal" className="-top-4 right-1/2 translate-x-1/2 rotate-3" />
          <div className="aspect-[3/4] bg-kumo-border/20 border border-[#DCD5E6] relative overflow-hidden">
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full text-kumo-terracotta/30 p-8"
              viewBox="0 0 100 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M50 85 C -20 50, 10 10, 50 30 C 90 10, 120 50, 50 85 Z" fill="currentColor" />
            </svg>
          </div>
          <p className="absolute bottom-4 w-full left-0 text-center font-handwriting text-[18px] text-kumo-dark font-bold">
            we love mail 🤍
          </p>
        </motion.div>
      </div>
    </div>
  );
}
