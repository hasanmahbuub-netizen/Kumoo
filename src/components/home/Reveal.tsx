'use client';

import { type ReactNode, useEffect, useRef } from 'react';

export function Reveal({ children, delayClass = '', className = '' }: { children: ReactNode; delayClass?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`animate-up ${delayClass} ${className}`}>
      {children}
    </div>
  );
}
