'use client';

import { useEffect } from 'react';

/**
 * On the archive index only the grid scrolls, not the page. A wheel
 * gesture over the header or the margins is passed on to the grid, so the
 * archive scrolls wherever the pointer is. Nothing to render.
 */
export default function ArchiveScrollForwarder() {
  useEffect(() => {
    const onWheel = (event) => {
      // Nothing behind the mobile menu modal may move
      if (document.body.classList.contains('mobile-nav-open')) return;
      const scroller = document.querySelector('[class*="containerContent"]');
      if (!scroller || scroller.contains(event.target)) return;
      scroller.scrollBy({ top: event.deltaY });
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  return null;
}
