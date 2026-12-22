'use client';

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { FrameSequence } from '@/components/craft/FrameSequence';
import { YarnPath } from '@/components/craft/YarnPath';
import { Opening } from './Opening';
import css from './Hero.module.css';

/** Centre of each piece in yarn units: x on wide screens; mx and my in the two-line version for phones. */
const place = (x: number, mx: number, my: number, z = 1, mz = 1) =>
  ({ '--x': x, '--mx': mx, '--my': my, '--z': z, '--mz': mz }) as CSSProperties;

const UPPER_ROW = 3.02;
const LETTERS = [
  { name: 'K', style: place(1.21, 1.21, UPPER_ROW) },
  { name: 'U', style: place(4.08, 4.08, UPPER_ROW) },
  { name: 'M', style: place(7.45, 1.73, 0, 1, 2) },
];

const COW_FRAMES = 13;
const COW_AHEAD = 6;
/** Degrees. Further than this and the ropes would reach the words beside them; narrow screens have less room. */
const maxSwing = () =>
  window.innerWidth < 768 ? 1.2 : window.matchMedia('(min-aspect-ratio: 1/1)').matches ? 5 : 2;

/** The cow has its own place: a yarn swing hanging from the top of the page. Scrolling or a click sets it going. */
function Swing() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [moos, setMoos] = useState(0);
  const [talking, setTalking] = useState(false);
  const look = useMotionValue(COW_AHEAD);
  const frame = useSpring(look, { stiffness: 120, damping: 18 });
  const push = useMotionValue(0);
  const angle = useSpring(push, { stiffness: 16, damping: 1.7 });
  const { scrollY } = useScroll();

  useMotionValueEvent(useVelocity(scrollY), 'change', (speed) => {
    if (reduced) return;
    const max = maxSwing();
    push.set(Math.max(-max, Math.min(max, (speed / 2100) * max)));
  });

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box || box.bottom < 0) return;
      const offset = (event.clientX - box.left - box.width / 2) / (window.innerWidth * 0.35);
      look.set(COW_AHEAD + Math.max(-1, Math.min(1, offset)) * COW_AHEAD);
    };
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, [look]);

  useEffect(() => {
    if (!moos) return;
    setTalking(true);
    if (!reduced) push.set(moos % 2 ? -maxSwing() : maxSwing());
    const letGo = setTimeout(() => push.set(0), 280);
    const quiet = setTimeout(() => setTalking(false), 1600);
    return () => {
      clearTimeout(letGo);
      clearTimeout(quiet);
    };
  }, [moos, push, reduced]);

  return (
    <div ref={ref} className={css.swing}>
      <motion.div className={css.pendulum} style={{ rotate: angle }}>
        <div className={css.sway}>
          <div className={css.ropes} />
          <FrameSequence
            src="/render/hero/swing-#.webp"
            poster="/render/hero/swing-06.webp"
            count={COW_FRAMES}
            width={640}
            height={720}
            frame={frame}
            onDemand
            className={css.seat}
          />
          <button
            type="button"
            onClick={() => setMoos((n) => n + 1)}
            aria-label="Push the cow on the swing"
            className={css.push}
          />
          <AnimatePresence>
            {talking && (
              <motion.span
                role="status"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 7 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                className={`${css.moo} bg-white border border-[#DCD5E6] shadow-lg rounded-2xl rounded-bl-none px-4 py-1 font-handwriting font-bold text-[22px] text-[#6a5e95]`}
              >
                moo!
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function Wordmark({ lastO }: { lastO: RefObject<HTMLDivElement | null> }) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const violet = useTransform(scrollY, (y) => (reduced ? 0 : y / 26));
  const teal = useTransform(scrollY, (y) => (reduced ? 0 : -y / 64));
  return (
    <div className={css.stage} role="group" aria-label="KUMOO, crocheted in violet yarn, with two balls of yarn for the Os">
      {LETTERS.map(({ name, style }, index) => (
        <div key={name} className={`${css.piece} ${css.letter}`} style={{ ...style, '--turn': LETTERS.length - 1 - index } as CSSProperties}>
          <div className={`${css.squash} absolute inset-0`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/render/hero/${name}.webp`} alt="" width={960} height={960} fetchPriority="high" className="w-full h-full" />
          </div>
          <span className={css.hit} />
        </div>
      ))}
      <svg aria-hidden="true" className={css.thread} viewBox="0 0 100 100" preserveAspectRatio="none">
        <YarnPath d="M 66 8 C 30 4 0 44 26 56 S 84 40 80 118" />
      </svg>
      <div className={`${css.piece} ${css.teal}`} style={place(10.67, 4.95, 0, 2, 3)}>
        <FrameSequence src="/render/hero/teal-#.webp" poster="/render/hero/teal-00.webp" count={18} width={480} height={480} frame={teal} loop onDemand />
      </div>
      <div ref={lastO} className={`${css.piece} ${css.lastO}`} style={place(13.2, 7.4, 0, 3, 4)}>
        <FrameSequence src="/render/hero/violet-#.webp" poster="/render/hero/violet-00.webp" count={36} width={480} height={480} frame={violet} loop onDemand />
      </div>
    </div>
  );
}

export function Hero() {
  const lastO = useRef<HTMLDivElement>(null);
  return (
    <section className={`${css.hero} relative w-full h-[100svh] -mt-24 md:-mt-32 overflow-hidden bg-[#F6F4F9]`}>
      <div className="absolute inset-0 opacity-[0.25] pointer-events-none" style={{ backgroundImage: 'url("/textures/cream-paper.png")' }} />
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,transparent_55%,rgba(208,200,227,0.42)_100%)]" />
      <Swing />
      <div className={css.words}>
        <h1 className="font-display font-black text-kumo-dark tracking-[-0.035em] leading-[1.02] text-balance">
          Crocheted plushies, cute enough to keep forever.
        </h1>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center px-[26px] py-[15px] md:px-[34px] md:py-[17px] bg-kumo-dark text-white font-display text-[17px] font-bold -rotate-1 hover:rotate-0 hover:bg-kumo-terracotta transition-[rotate,background-color] shadow-[0_12px_24px_rgba(26,24,38,0.24)] rounded-[4px]"
        >
          Enter the shop
        </Link>
      </div>
      <Wordmark lastO={lastO} />
      <Opening lastO={lastO} />
    </section>
  );
}
