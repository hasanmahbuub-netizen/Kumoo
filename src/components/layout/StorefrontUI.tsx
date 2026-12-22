'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export function StorefrontUI({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname && pathname.startsWith('/admin') ? null : <>{children}</>;
}
