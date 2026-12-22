'use client';

import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useInView, useReducedMotion } from 'motion/react';
import { useIsMobile } from '@/lib/use-is-mobile';
import { DIARY_PAGES } from './diary-pages';
import css from './Diary.module.css';

const COUNT = DIARY_PAGES.length;
const AUTOPLAY_MS = 6000;
/** How far a finger travels for a whole page turn, as a part of the visible width. */
const DRAG_REACH = 0.55;

type Direction = 1 | -1;
type Side = 'left' | 'right';
const wrap = (n: number) => (n + COUNT) % COUNT;

/** Every page turn is a short film, one for each way. Turning back uses the film of the previous page. */
const film = (spread: number, direction: Direction) =>
  direction === 1 ? `/render/diary/turn-${spread}.mp4` : `/render/diary/turn-${wrap(spread - 1)}-back.mp4`;

export function Diary() {
  const windowRef = useRef<HTMLDivElement>(null);
  const films = useRef<Record<Direction, HTMLVideoElement | null>>({ 1: null, [-1]: null });
  const drag = useRef<{ x: number; y: number; direction: Direction | 0; turning: boolean; moved: boolean } | null>(null);
  const busy = useRef(false);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const near = useInView(windowRef, { margin: '80% 0px', once: true });
  const visible = useInView(windowRef, { amount: 0.4 });
  const [spread, setSpread] = useState(0);
  const [side, setSide] = useState<Side>('left');
  const [active, setActive] = useState<Direction | 0>(0);
  const [touched, setTouched] = useState(false);
  const [hovered, setHovered] = useState(false);

  /** Swaps the still underneath, then lets go of the film once the new still is on screen. */
  const settle = useCallback((next: number) => {
    setSpread(next);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setActive(0);
        busy.current = false;
      }),
    );
  }, []);

  const turn = useCallback(
    async (direction: Direction) => {
      if (busy.current) return;
      busy.current = true;
      const next = wrap(spread + direction);
      const video = films.current[direction];
      if (isMobile) setSide(direction === 1 ? 'left' : 'right');
      if (!video || reduced || video.readyState < 3) return settle(next);
      video.onended = () => settle(next);
      try {
        await video.play();
        setActive(direction);
      } catch {
        settle(next); // Low power mode can refuse to play; the page still changes.
      }
    },
    [spread, isMobile, reduced, settle],
  );

  /** One step through the diary: a page on phones, a spread everywhere else. */
  const step = useCallback(
    (direction: Direction) => {
      if (isMobile && !busy.current) {
        if (direction === 1 && side === 'left') return setSide('right');
        if (direction === -1 && side === 'right') return setSide('left');
      }
      void turn(direction);
    },
    [isMobile, side, turn],
  );

  useEffect(() => {
    if (reduced || touched || hovered || !visible) return;
    const timer = setTimeout(() => step(1), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [reduced, touched, hovered, visible, step]);

  const goTo = (index: number, nextSide: Side = 'left') => {
    if (busy.current) return;
    setTouched(true);
    setSide(nextSide);
    if (index === wrap(spread + 1)) void turn(1);
    else setSpread(index);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    setTouched(true);
    step(event.key === 'ArrowRight' ? 1 : -1);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (busy.current || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, direction: 0, turning: false, moved: false };
  };

  const onPointerMove = (event: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
      d.moved = true;
      d.direction = dx < 0 ? 1 : -1;
      setTouched(true);
      windowRef.current?.setPointerCapture(event.pointerId);
      // On a phone, swiping inside a spread only moves to the page beside it.
      const video = films.current[d.direction];
      const pans = isMobile && side === (d.direction === 1 ? 'left' : 'right');
      if (!pans && !reduced && video && video.readyState >= 3) {
        d.turning = true;
        busy.current = true;
        setActive(d.direction);
      }
    }
    if (!d.turning) return;
    // The page follows the hand.
    const video = films.current[d.direction as Direction];
    const reach = (windowRef.current?.clientWidth ?? 1) * DRAG_REACH;
    const progress = Math.min(1, Math.max(0, (-dx * d.direction) / reach));
    if (video && !video.seeking) video.currentTime = progress * 0.96 * video.duration;
  };

  const onPointerUp = (event: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved || !d.direction) return;
    const direction = d.direction;
    if (!d.turning) return step(direction);
    const video = films.current[direction]!;
    const pulled = -(event.clientX - d.x) * direction;
    if (event.type === 'pointerup' && pulled > 40) {
      busy.current = false;
      return void turn(direction);
    }
    // Let the page fall back.
    let last = performance.now();
    const fall = (now: number) => {
      const time = video.currentTime - ((now - last) / 1000) * 1.4;
      last = now;
      if (time > 0.02) {
        if (!video.seeking) video.currentTime = time;
        requestAnimationFrame(fall);
      } else {
        video.currentTime = 0;
        setActive(0);
        busy.current = false;
      }
    };
    requestAnimationFrame(fall);
  };

  const positions: { spread: number; side: Side }[] = isMobile
    ? DIARY_PAGES.flatMap((_, i) => [{ spread: i, side: 'left' as const }, { spread: i, side: 'right' as const }])
    : DIARY_PAGES.map((_, i) => ({ spread: i, side: 'left' as const }));

  return (
    <section aria-label="The diary" className="relative w-full pt-24 md:pt-32 pb-16 bg-[#F6F4F9] overflow-hidden">
      <div className="layout-container relative z-10 flex flex-col items-center text-center pointer-events-none">
        <h2 className="text-[60px] md:text-[80px] leading-[0.9] font-black text-[#2A2736] font-display tracking-tighter">
          THE DIARY.
        </h2>
        <p className="text-[20px] md:text-[24px] text-kumo-terracotta mt-4 max-w-md font-handwriting -rotate-2">
          Swipe or drag to flip the pages.
        </p>
      </div>
      <div
        ref={windowRef}
        role="group"
        tabIndex={0}
        aria-roledescription="notebook"
        aria-label="Open notebook. Use the left and right arrow keys to turn the pages."
        className={css.window}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div className={css.desk} data-side={side}>
          {DIARY_PAGES.map((_, i) => (
            <Image
              key={i}
              src={`/render/diary/spread-${i}.webp`}
              alt=""
              fill
              draggable={false}
              sizes="(max-width: 767px) 237vw, 100vw"
              loading={near ? 'eager' : 'lazy'}
              className={css.spread}
              data-shown={i === spread}
            />
          ))}
          {near &&
            !reduced &&
            ([1, -1] as const).map((direction) => (
              <video
                key={film(spread, direction)}
                ref={(node) => {
                  films.current[direction] = node;
                }}
                src={film(spread, direction)}
                muted
                playsInline
                preload="auto"
                tabIndex={-1}
                aria-hidden="true"
                className={css.turn}
                data-active={active === direction}
              />
            ))}
        </div>
      </div>
      <p className="sr-only" aria-live={touched ? 'polite' : 'off'}>
        {isMobile ? DIARY_PAGES[spread][side] : `${DIARY_PAGES[spread].left} ${DIARY_PAGES[spread].right}`}
      </p>
      <div className="relative z-10 -mt-2 flex justify-center items-center">
        <TurnButton label="Previous page" onClick={() => (setTouched(true), step(-1))} />
        {positions.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Page ${i + 1} of ${positions.length}`}
            aria-current={p.spread === spread && (!isMobile || p.side === side)}
            onClick={() => goTo(p.spread, p.side)}
            className="group p-1.5 md:p-2"
          >
            <span className="block w-2.5 h-2.5 md:w-3 md:h-3 rounded-full transition-colors bg-[#CFC6DC] group-hover:bg-[#A196C9] group-aria-[current=true]:bg-[#2e7080]" />
          </button>
        ))}
        <TurnButton label="Next page" flip onClick={() => (setTouched(true), step(1))} />
      </div>
    </section>
  );
}

function TurnButton({ label, flip = false, onClick }: { label: string; flip?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="mx-2 w-11 h-11 grid place-items-center text-[#2A2736]/60 hover:text-[#2A2736] transition-colors"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`w-6 h-6 ${flip ? '-scale-x-100' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 11c-5-1.500-10-.5-16 1M10 5.500C8.500 8.500 6.500 10.500 4 12c3 1 5.500 3 7 6" />
      </svg>
    </button>
  );
}
