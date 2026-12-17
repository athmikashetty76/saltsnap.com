'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Animate committed navigation, including category/search query changes. */
export default function PageMotion() {
  const pathname = usePathname();
  const params = useSearchParams();
  const route = `${pathname}?${params.toString()}`;
  const previous = useRef(route);
  useEffect(() => {
    if (previous.current === route) return;
    previous.current = route;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = document.getElementById('editorial-content');
    if (!main || typeof main.animate !== 'function') return;
    const animation = main.animate(
      [{ opacity: 0.6, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 240, easing: 'cubic-bezier(.2,.7,.3,1)' }
    );
    return () => animation.cancel();
  }, [route]);
  return null;
}
