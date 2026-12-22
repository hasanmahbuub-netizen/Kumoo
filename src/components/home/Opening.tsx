'use client';

import { type RefObject, useEffect, useRef } from 'react';
import css from './Opening.module.css';

/* These describe the film and must match blender/opening.py. */
const FPS = 30;
const FRAMES = 46;
const COVER = 25;
const PEAK = 26;
const [FAR, NEAR, END] = [64, 2.7, 9];
const BALL = 1.45;
const HALF_VIEW = Math.tan((20 * Math.PI) / 180);

/** Give up if the film has not started by then; nobody should wait for an animation. */
const PATIENCE_MS = 1800;
/** Long enough for the letters, the swing and the words to finish arriving. */
const SETTLE_MS = 1800;

function distance(frame: number) {
  if (frame <= COVER) return FAR * (NEAR / FAR) ** ((frame / COVER) ** 1.15);
  if (frame <= PEAK) return NEAR;
  const t = Math.min(1, (frame - PEAK) / (FRAMES - 1 - PEAK));
  return NEAR * (END / NEAR) ** (1 - (1 - t) ** 2.4);
}

/** The ball's radius as a part of the film's width. */
const radiusAt = (frame: number) => Math.tan(Math.asin(BALL / distance(frame))) / HALF_VIEW / 2;

/**
 * The first thing a visitor sees: a ball of yarn rolls in from the distance until it fills the screen, then drops
 * into place as the last O. `html[data-opening]` tells the hero where we are: roll, land, set, then nothing.
 */
export function Opening({ lastO }: { lastO: RefObject<HTMLDivElement | null> }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const video = videoRef.current;
    if (!video || root.dataset.opening !== 'roll') return;

    let raf = 0;
    let shown = 0;
    let stopped = false;
    let settled: ReturnType<typeof setTimeout> | undefined;
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;

    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(patience);
      video.pause();
      events.forEach((name) => window.removeEventListener(name, skip));
    };
    const skip = () => {
      stop();
      delete root.dataset.opening;
    };
    const land = () => {
      stop();
      root.dataset.opening = 'set';
      settled = setTimeout(() => delete root.dataset.opening, SETTLE_MS);
    };
    const patience = setTimeout(skip, PATIENCE_MS);

    const follow = () => {
      if (!root.dataset.opening) return stop(); // The page stopped waiting.
      raf = requestAnimationFrame(follow);
      const frame = video.currentTime * FPS;
      if (frame > 0) clearTimeout(patience);
      if (frame < PEAK) return;
      root.dataset.opening = 'land';
      const target = lastO.current?.getBoundingClientRect();
      if (!target) return skip();
      const t = Math.min(1, (frame - PEAK) / (FRAMES - 1 - PEAK));
      const size = video.offsetWidth;
      // In its own picture the ball is 1.45 of 4.4 units wide, and sits a little below the middle.
      const unit = target.width / 4.4;
      const ease = t * t * (3 - 2 * t);
      const scale = 1 + ((BALL * unit) / (radiusAt(FRAMES - 1) * size) - 1) * ease;
      const x = (target.left + target.width / 2 - window.innerWidth / 2) * ease;
      const y = (target.top + target.height / 2 + 0.146 * unit - window.innerHeight / 2) * ease - Math.sin(t * Math.PI) * window.innerHeight * 0.07;
      video.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`;
      // Only the ball itself covers the page now. The picture on screen can be a frame behind the clock.
      const edge = radiusAt(Math.max(PEAK, Math.floor(shown || frame))) * size;
      video.style.maskImage = `radial-gradient(circle, #000 ${edge}px, transparent ${edge * 1.09}px)`;
      if (video.ended || t >= 1) land();
    };

    const onFrame = (_: number, info: VideoFrameCallbackMetadata) => {
      if (stopped) return;
      shown = info.mediaTime * FPS;
      video.requestVideoFrameCallback(onFrame);
    };
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onFrame);

    events.forEach((name) => window.addEventListener(name, skip, { passive: true }));
    video.src = `/render/hero/opening${Math.max(window.innerWidth, window.innerHeight) * window.devicePixelRatio > 1100 && window.innerWidth >= 768 ? '' : '-small'}.mp4`;
    video.play().then(
      () => {
        if (!stopped) raf = requestAnimationFrame(follow);
      },
      () => {
        if (!stopped) skip();
      },
    );

    return () => {
      stop();
      clearTimeout(settled);
      if (root.dataset.opening !== 'roll') delete root.dataset.opening;
    };
  }, [lastO]);

  return (
    <div className={css.opening} aria-hidden="true">
      <video ref={videoRef} className={css.film} muted playsInline preload="none" tabIndex={-1} />
    </div>
  );
}
