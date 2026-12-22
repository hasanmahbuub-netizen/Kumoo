'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

type Point = { x: number; y: number };
type Stitch = Point & { angle: number; look: number; born: number; undone?: number };

/* The picture comes from blender/cursor.py: 100 pixels per unit for the hook, 40 for the yarn. */
const SHEET = '/render/cursor.webp';
const HOOK = { width: 340, height: 60, turns: 6, tip: 5, throat: 48 };
const STITCH = { width: 96, height: 80, y: 360 };
const STRAND = { width: 80, height: 32, y: 444 };
const HOOK_SCALE = 0.36;
const YARN_SCALE = 0.3;
/** How far one stitch moves the chain along: 0.83 units. */
const PITCH = 0.83 * 40 * YARN_SCALE;

const LONGEST = 26;
const REST_MS = 700;
const HANDLE_ANGLE = 0.92;
const LOOSE_END = { nodes: 9, gap: 7 };

const WANTED = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const NATIVE = 'input, textarea, select, option, iframe, [contenteditable]';
const PRESSABLE = 'a, button, label, summary, [role="button"]';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WANTED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** Mouse users get a crochet hook that works a chain of stitches along the path it travels. */
export function CrochetCursor() {
  const wanted = useSyncExternalStore(subscribe, () => window.matchMedia(WANTED).matches, () => false);
  return wanted ? <Hook /> : null;
}

/** Quick start, a little too far, then settled. */
const pop = (t: number) => (t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);

function Hook() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const root = document.documentElement;
    const sheet = new Image();
    let ready = false;
    let raf = 0;
    let last = 0;
    let sharpness = 1;

    const tip: Point = { x: 0, y: 0 };
    let present = false;
    let hot = 0;
    let overPressable = false;
    let pressed = false;
    let movedAt = 0;

    /** Where the hook has been and the chain has not reached yet. */
    let path: Point[] = [];
    let end: Point = { x: 0, y: 0 };
    let chain: Stitch[] = [];
    let owed = 0;
    let made = 0;
    let turn = 0;
    let undoneAt = 0;
    const loose = Array.from({ length: LOOSE_END.nodes }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    let dirty: [number, number, number, number] | null = null;

    const fit = () => {
      sharpness = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * sharpness;
      canvas.height = window.innerHeight * sharpness;
      dirty = null;
      wake();
    };
    const wake = () => {
      if (!raf && ready) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    /** Works along the path at a pace that catches up quickly after a fast move. */
    const crochet = (now: number, dt: number) => {
      owed = Math.min(owed + dt * Math.max(24, (path.length ? distanceLeft() / PITCH : 0) * 7), 6);
      let count = 0;
      while (owed >= 1) {
        while (path.length && Math.hypot(path[0].x - end.x, path[0].y - end.y) < PITCH) path.shift();
        if (!path.length) {
          owed = 0;
          break;
        }
        const angle = Math.atan2(path[0].y - end.y, path[0].x - end.x);
        const next: Point = { x: end.x + Math.cos(angle) * PITCH, y: end.y + Math.sin(angle) * PITCH };
        chain.push({ x: (end.x + next.x) / 2, y: (end.y + next.y) / 2, angle, look: made++ % 3, born: now });
        end = next;
        owed--;
        count++;
      }
      return count;
    };
    const distanceLeft = () => {
      let sum = 0;
      let from = end;
      for (const point of path) {
        sum += Math.hypot(point.x - from.x, point.y - from.y);
        from = point;
      }
      return sum;
    };

    /** The oldest stitches come undone, so the yarn never piles up on the page. */
    const unravel = (now: number) => {
      const standing = chain.filter((stitch) => !stitch.undone);
      const resting = now - movedAt > REST_MS || !present;
      let extra = Math.max(0, standing.length - LONGEST);
      if (!extra && resting && standing.length && now - undoneAt > 28) extra = 1;
      if (extra) undoneAt = now;
      for (let i = 0; i < extra; i++) standing[i].undone = now;
      chain = chain.filter((stitch) => !stitch.undone || now - stitch.undone < 170);
    };

    const dangle = (from: Point, dt: number) => {
      const step = Math.min(dt, 1 / 40) * 60;
      loose.forEach((node, i) => {
        if (!i) return;
        const vx = (node.x - node.px) * 0.9;
        const vy = (node.y - node.py) * 0.9;
        node.px = node.x;
        node.py = node.y;
        node.x += vx * step;
        node.y += vy * step + 0.55 * step;
      });
      for (let pass = 0; pass < 5; pass++) {
        loose[0].x = from.x;
        loose[0].y = from.y;
        for (let i = 1; i < loose.length; i++) {
          const [a, b] = [loose[i - 1], loose[i]];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const pull = 1 - LOOSE_END.gap / (Math.hypot(dx, dy) || 1);
          b.x -= dx * pull * (i > 1 ? 0.5 : 1);
          b.y -= dy * pull * (i > 1 ? 0.5 : 1);
          if (i > 1) {
            a.x += dx * pull * 0.5;
            a.y += dy * pull * 0.5;
          }
        }
      }
    };

    const box = { l: 0, t: 0, r: 0, b: 0 };
    const cover = (x: number, y: number, margin: number) => {
      box.l = Math.min(box.l, x - margin);
      box.t = Math.min(box.t, y - margin);
      box.r = Math.max(box.r, x + margin);
      box.b = Math.max(box.b, y + margin);
    };
    const at = (x: number, y: number, angle: number, scale: number) => {
      const c = Math.cos(angle) * scale * sharpness;
      const s = Math.sin(angle) * scale * sharpness;
      context.setTransform(c, s, -s, c, x * sharpness, y * sharpness);
    };

    /** Lays loose yarn along a line, in short overlapping pieces. */
    const strand = (points: Point[], scale = YARN_SCALE * 0.62, taper = false) => {
      const piece = 14;
      const gap = 9 * scale;
      let left = 0;
      let k = 0;
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        for (; left < length; left += gap) {
          const t = left / length;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          at(x, y, angle, taper ? scale * (1 - (0.45 * (i - 1 + t)) / points.length) : scale);
          context.drawImage(sheet, (k++ * 11) % (STRAND.width - piece), STRAND.y, piece, STRAND.height, -piece / 2, -STRAND.height / 2, piece, STRAND.height);
          cover(x, y, 8);
        }
        left -= length;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const count = crochet(now, dt);
      unravel(now);
      hot += ((overPressable ? 1 : 0) - hot) * Math.min(1, dt * 16);

      // Each stitch is one turn of the wrist: over, catch, pull through.
      const working = path.length > 0 || count > 0;
      turn = working ? turn + dt * 6.5 : turn + (Math.ceil(turn) - turn) * Math.min(1, dt * 9);
      const cycle = (1 - Math.cos((turn % 1) * Math.PI * 2)) / 2;
      const angle = HANDLE_ANGLE - 0.16 * cycle - 0.22 * hot;
      const size = HOOK_SCALE * (1 + 0.14 * hot) * (pressed ? 0.9 : 1);
      const reach = cycle * 4;
      const nose = { x: tip.x + Math.cos(angle) * reach, y: tip.y + Math.sin(angle) * reach };
      const throat = {
        x: nose.x + Math.cos(angle) * (HOOK.throat - HOOK.tip) * size,
        y: nose.y + Math.sin(angle) * (HOOK.throat - HOOK.tip) * size,
      };
      dangle(throat, dt);

      context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
      if (dirty) context.clearRect(...dirty);
      else context.clearRect(0, 0, canvas.width, canvas.height);
      box.l = box.t = Infinity;
      box.r = box.b = -Infinity;

      const standing = chain.filter((stitch) => !stitch.undone);
      if (standing.length > 1) {
        context.beginPath();
        standing.forEach((stitch, i) => (i ? context.lineTo(stitch.x + 2, stitch.y + 5) : context.moveTo(stitch.x + 2, stitch.y + 5)));
        context.lineWidth = 13;
        context.lineCap = context.lineJoin = 'round';
        context.strokeStyle = 'rgba(38, 32, 74, 0.1)';
        context.stroke();
      }
      // Stitches that come undone turn back into plain yarn.
      strand(chain.slice(0, chain.length - standing.length + 1));
      for (const stitch of chain) {
        const grown = stitch.undone ? 1 - (now - stitch.undone) / 170 : Math.max(0.2, pop((now - stitch.born) / 190));
        at(stitch.x, stitch.y, stitch.angle, YARN_SCALE * Math.max(0, grown));
        context.drawImage(sheet, stitch.look * STITCH.width, STITCH.y, STITCH.width, STITCH.height, -STITCH.width / 2, -STITCH.height / 2, STITCH.width, STITCH.height);
        cover(stitch.x, stitch.y, 22);
      }
      if (present) {
        if (chain.length) strand([end, ...path, throat]);
        strand(loose, undefined, true);
        at(nose.x, nose.y, angle, size);
        const frame = Math.round(cycle * (HOOK.turns - 1));
        context.shadowColor = 'rgba(38, 32, 74, 0.28)';
        context.shadowBlur = 5 * sharpness;
        context.shadowOffsetX = 2 * sharpness;
        context.shadowOffsetY = 4 * sharpness;
        context.drawImage(sheet, 0, frame * HOOK.height, HOOK.width, HOOK.height, -HOOK.tip, -HOOK.height / 2, HOOK.width, HOOK.height);
        context.shadowColor = 'transparent';
        // The loop that is on the hook right now.
        const across = { x: -Math.sin(angle) * 5.5, y: Math.cos(angle) * 5.5 };
        strand([
          { x: throat.x - across.x, y: throat.y - across.y },
          { x: throat.x + across.x, y: throat.y + across.y },
        ]);
        cover(tip.x, tip.y, 160);
      }
      dirty = box.r > box.l ? [box.l - 4, box.t - 4, box.r - box.l + 8, box.b - box.t + 8] : [0, 0, 0, 0];

      const calm = !working && !chain.length && now - movedAt > 1600 && Math.abs(hot - (overPressable ? 1 : 0)) < 0.01;
      raf = calm ? 0 : requestAnimationFrame(tick);
    };

    const hide = () => {
      if (!present) return;
      present = false;
      path = [];
      root.classList.remove('crocheting');
      wake();
    };
    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (event.pointerType !== 'mouse' || target?.closest(NATIVE)) return hide();
      tip.x = event.clientX;
      tip.y = event.clientY;
      const rested = performance.now() - movedAt > REST_MS;
      movedAt = performance.now();
      overPressable = !!target?.closest(PRESSABLE);
      if (!ready) return;
      if (!present) {
        present = true;
        path = [];
        end = { ...tip };
        loose.forEach((node, i) => {
          node.x = node.px = tip.x + 8;
          node.y = node.py = tip.y + 12 + i * LOOSE_END.gap;
        });
        root.classList.add('crocheting');
      } else if (rested && !chain.length) end = { ...tip };
      const before = path.at(-1) ?? end;
      if (Math.hypot(tip.x - before.x, tip.y - before.y) > 3) path.push({ ...tip });
      wake();
    };
    /** The page can change under a still pointer. */
    const recheck = () => {
      if (!present) return;
      overPressable = !!document.elementFromPoint(tip.x, tip.y)?.closest(PRESSABLE);
      wake();
    };
    const press = (event: PointerEvent) => {
      pressed = event.type === 'pointerdown';
      movedAt = performance.now();
      wake();
    };

    sheet.src = SHEET;
    sheet.decode().then(
      () => {
        ready = true;
        fit();
      },
      () => {}, // Without the picture the normal cursor simply stays.
    );
    const passive = { passive: true };
    window.addEventListener('pointermove', move, passive);
    window.addEventListener('pointerdown', press, passive);
    window.addEventListener('pointerup', press, passive);
    window.addEventListener('scroll', recheck, passive);
    window.addEventListener('resize', fit);
    window.addEventListener('blur', hide);
    root.addEventListener('pointerleave', hide);
    return () => {
      ready = false;
      cancelAnimationFrame(raf);
      root.classList.remove('crocheting');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', press);
      window.removeEventListener('scroll', recheck);
      window.removeEventListener('resize', fit);
      window.removeEventListener('blur', hide);
      root.removeEventListener('pointerleave', hide);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-[9999]" />;
}
