'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/** Storefront pages leave room for the fixed navbar; the CMS brings its own layout. */
export function MainContent({ children }: { children: ReactNode }) {
  const isAdmin = usePathname()?.startsWith('/admin');
  return (
    <main className={isAdmin ? 'flex-grow relative' : 'flex-grow pt-24 md:pt-32 relative bg-[#F6F4F9]'}>{children}</main>
  );
}
