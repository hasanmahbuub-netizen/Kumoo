'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type MotionValue, motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { YarnPath } from '@/components/craft/YarnPath';

const CATEGORIES = [
  { id: 'plushies', name: 'Plushies', img: '/products/061538e7-af87-4aac-be03-a90b068372af.jpg', tilt: -4 },
  { id: 'bags', name: 'Bags', img: '/products/red-lattice-bag.jpg', tilt: 3 },
  { id: 'clothing', name: 'Apparel', img: '/products/floral-mesh-top.jpeg', tilt: -2 },
  { id: 'custom', name: 'Custom', img: '/products/pumpkin-cat.jpg', tilt: 5 },
];

function PeggedCard({ item, index, sway }: { item: (typeof CATEGORIES)[number]; index: number; sway: MotionValue<number> }) {
  // Every card hangs a little differently, so they never swing in step.
  const swing = useTransform(sway, (v) => v * (1 - index * 0.14) * (index % 2 ? 1 : 0.8));
  return (
    <div className={`relative ${index === 1 || index === 2 ? 'md:mt-[62px]' : 'md:mt-[34px]'} ${index % 2 ? 'mt-[36px]' : 'mt-[30px]'}`}>
      <motion.div style={{ rotate: swing, transformOrigin: '50% 0' }}>
        <motion.div
          initial={{ rotate: item.tilt * 4 }}
          whileInView={{ rotate: item.tilt }}
          viewport={{ once: true, margin: '-60px' }}
          whileHover={{ rotate: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 5, mass: 0.9 }}
          style={{ transformOrigin: '50% 0' }}
          className="group relative flex flex-col items-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/render/peg.webp"
            alt=""
            width={35}
            height={80}
            className="absolute z-20 left-1/2 -translate-x-1/2 -top-[34px] md:-top-[42px] h-[62px] md:h-[78px] w-auto pointer-events-none"
          />
          <Link
            href={`/shop?cat=${item.id}`}
            className="block relative bg-white pt-2 px-2 pb-4 md:pt-3 md:px-3 md:pb-6 shadow-[0_15px_30px_-5px_rgba(0,0,0,0.20)] group-hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3)] transition-shadow"
          >
            <div className="relative w-[38vw] max-w-[170px] md:w-[17vw] md:max-w-[240px] aspect-[3/4] overflow-hidden bg-kumo-border/20 border border-[#DCD5E6]">
              <Image
                src={item.img}
                alt=""
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 768px) 170px, 240px"
              />
            </div>
            <h3 className="mt-4 mb-2 text-center font-display font-bold text-[20px] md:text-[28px] text-[#052C46] group-hover:text-kumo-terracotta transition-colors duration-300 leading-none">
              {item.name}
            </h3>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Categories() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  // Scrolling makes a breeze: the faster you go, the more the washing line sways.
  const sway = useSpring(useTransform(useVelocity(scrollY), [-2500, 0, 2500], reduced ? [0, 0, 0] : [7, 0, -7]), {
    stiffness: 60,
    damping: 6,
  });
  return (
    <section className="relative w-full pt-16 pb-20 md:pt-32 md:pb-32 bg-kumo-offwhite overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'url("/textures/cream-paper.png")' }} />
      <h2 className="relative z-10 text-center pt-16 md:pt-0 mb-10 md:mb-16 font-handwriting text-[48px] md:text-[80px] text-[#052C46] leading-none -rotate-2">
        Pick a thread...
      </h2>
      {/* The hero's yarn drops in from above and becomes the line. */}
      <svg aria-hidden="true" className="absolute top-0 right-0 h-[122px] w-[14vw] md:h-[130px] pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
        <YarnPath d="M 20 -8 C 20 40 60 62 110 60" />
      </svg>
      <div className="relative">
        {[0, 1].map((row) => (
          <svg
            key={row}
            aria-hidden="true"
            className={`absolute left-0 w-full h-[70px] pointer-events-none overflow-visible ${row ? 'md:hidden top-[calc(50%+4px)]' : 'top-0'}`}
            viewBox="0 0 100 70"
            preserveAspectRatio="none"
          >
            <YarnPath d="M -2 8 Q 50 92 102 0" />
          </svg>
        ))}
        <div className="relative z-10 mx-auto grid grid-cols-2 md:grid-cols-4 justify-items-center gap-y-16 max-w-[1300px] px-4 md:px-10">
          {CATEGORIES.map((item, index) => (
            <PeggedCard key={item.id} item={item} index={index} sway={sway} />
          ))}
        </div>
      </div>
    </section>
  );
}
