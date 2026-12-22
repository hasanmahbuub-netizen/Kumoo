'use client';

import { useEffect, useRef } from 'react';
import { type MotionValue, useMotionValueEvent } from 'motion/react';

/** Loads frames in the order that is useful soonest: a rough pass first, then the ones in between. */
function loadingOrder(count: number) {
  const order = new Set<number>([0, count - 1]);
  for (let step = 16; step >= 1; step /= 2) for (let i = 0; i < count; i += step) order.add(i);
  return [...order];
}

/**
 * Plays rendered frames on a canvas, following a motion value that holds the frame number.
 * Nothing downloads until the canvas is close to the screen.
 */
export function FrameSequence({
  src,
  count,
  width,
  height,
  frame,
  loop = false,
  margin = '100% 0px',
  poster,
  onDemand = false,
  className = '',
}: {
  /** Path of a frame, with # where its two-digit number goes. */
  src: string;
  count: number;
  width: number;
  height: number;
  frame: MotionValue<number>;
  loop?: boolean;
  margin?: string;
  /** Shown until the first frame is ready. */
  poster?: string;
  /** Wait for the first movement before downloading the other frames. */
  onDemand?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<(value: number) => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const images: (HTMLImageElement | undefined)[] = Array(count);
    let shown = -1;
    let stopped = false;

    const draw = (value: number) => {
      const wanted = loop ? ((Math.round(value) % count) + count) % count : Math.min(count - 1, Math.max(0, Math.round(value)));
      let best = -1;
      for (let gap = 0; gap < count && best < 0; gap++) {
        if (images[wanted - gap]) best = wanted - gap;
        else if (images[wanted + gap]) best = wanted + gap;
      }
      if (best < 0 || best === shown) return;
      shown = best;
      canvas.style.backgroundImage = 'none';
      context.clearRect(0, 0, width, height);
      context.drawImage(images[best]!, 0, 0, width, height);
    };
    drawRef.current = draw;

    const load = async () => {
      const queue = loadingOrder(count);
      const worker = async () => {
        for (let i = queue.shift(); i !== undefined && !stopped; i = queue.shift()) {
          const image = new Image();
          image.src = src.replace('#', String(i).padStart(2, '0'));
          try {
            await image.decode();
          } catch {
            continue; // A missing frame is covered by its nearest neighbour.
          }
          images[i] = image;
          draw(frame.get());
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
    };

    if (onDemand) {
      const unsubscribe = frame.on('change', () => {
        unsubscribe();
        void load();
      });
      return () => {
        stopped = true;
        unsubscribe();
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void load();
      },
      { rootMargin: margin },
    );
    observer.observe(canvas);
    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, [src, count, width, height, frame, loop, margin, onDemand]);

  useMotionValueEvent(frame, 'change', (value) => drawRef.current(value));

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      aria-hidden="true"
      className={className}
      style={poster ? { background: `url(${poster}) center / 100% 100%` } : undefined}
    />
  );
}
