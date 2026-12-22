'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || '';

export function MetaPixel() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    if (!FB_PIXEL_ID) return;
    import('react-facebook-pixel')
      .then((module) => module.default)
      .then((pixel) => {
        pixel.init(FB_PIXEL_ID);
        pixel.pageView();
      });
  }, [pathname, searchParams]);
  return null;
}
