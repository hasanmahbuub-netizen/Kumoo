import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';

/** The hero's own minimum, from Hero.module.css. */
const MIN_HERO = 700;
/** Room the header needs, so it never drops in on top of the letters. */
const HEADER = 110;

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

/** False while the home page's hero is on screen. The header and the floating buttons wait for the second section. */
export function usePastHero() {
  const isHome = usePathname() === '/';
  const past = useSyncExternalStore(
    subscribe,
    () => window.scrollY > Math.max(window.innerHeight, MIN_HERO) - HEADER,
    () => false,
  );
  return !isHome || past;
}
