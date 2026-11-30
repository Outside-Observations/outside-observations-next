'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

import {
  scrollCollectionToSlide,
  setActiveCollection,
  snapCollectionToNearest,
} from '@/app/_components/Archive/state/visualEssayCollection';

const DRAG_THRESHOLD = 5;
const SNAP_RESTORE_DELAY = 160;
const LINE_HEIGHT_PX = 16;

/**
 * Horizontal scroller of a photo collection (visual essay). On top of the
 * native horizontal scroll (trackpad, touch) and its snapping:
 * - a vertical mouse wheel scrolls the collection sideways, until its ends;
 * - the mouse can drag it (a drag never counts as a click on the backdrop,
 *   which would close the entry);
 * - ?image=N (or "last") opens it on that image.
 * It also registers as the page's collection for the arrows / keys.
 */
export default function ArchiveVisualEssayScroller({ children, ...props }) {
  const ref = useRef(null);

  useEffect(() => setActiveCollection(ref.current), []);

  // Open on the image asked by the link (thumbnail carousel, arrows back)
  useLayoutEffect(() => {
    const scroller = ref.current;
    const raw = new URLSearchParams(window.location.search).get('image');
    const images = scroller?.querySelectorAll('[data-collection-image]') ?? [];
    if (!raw || images.length === 0) return;
    const index = raw === 'last' ? images.length - 1 : Number.parseInt(raw, 10);
    // 0 keeps the natural start, which shows the collection's text first
    if (!Number.isInteger(index) || index <= 0) return;
    scrollCollectionToSlide(scroller, images[Math.min(index, images.length - 1)], 'instant');
  }, []);

  useEffect(() => {
    const scroller = ref.current;
    if (!scroller) return undefined;

    let snapTimer = null;
    let drag = null;
    let suppressClick = false;

    // Free movement while the wheel or the mouse moves it, then a snap
    const suspendSnap = () => {
      scroller.style.scrollSnapType = 'none';
      window.clearTimeout(snapTimer);
    };
    const restoreSnap = () => {
      scroller.style.scrollSnapType = '';
      snapCollectionToNearest(scroller);
    };

    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return; // native sideways
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (max <= 0) return;
      const delta = event.deltaMode === 1 ? event.deltaY * LINE_HEIGHT_PX : event.deltaY;
      const atStart = scroller.scrollLeft <= 0 && delta < 0;
      const atEnd = scroller.scrollLeft >= max - 1 && delta > 0;
      if (atStart || atEnd) return;
      event.preventDefault();
      suspendSnap();
      scroller.scrollLeft += delta;
      snapTimer = window.setTimeout(restoreSnap, SNAP_RESTORE_DELAY);
    };

    const handlePointerDown = (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      // Text stays selectable
      if (event.target.closest?.('[data-collection-text]')) return;
      drag = { x: event.clientX, left: scroller.scrollLeft, id: event.pointerId, moved: false };
    };

    const handlePointerMove = (event) => {
      if (!drag) return;
      const deltaX = event.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(deltaX) < DRAG_THRESHOLD) return;
        drag.moved = true;
        try {
          scroller.setPointerCapture(drag.id);
        } catch {
          // Pointer already released: the drag still works without capture
        }
        scroller.dataset.dragging = 'true';
        suspendSnap();
      }
      scroller.scrollLeft = drag.left - deltaX;
    };

    const handlePointerUp = () => {
      if (!drag) return;
      const { moved } = drag;
      drag = null;
      if (!moved) return;
      delete scroller.dataset.dragging;
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
      restoreSnap();
    };

    const handleClickCapture = (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    };

    const preventNativeDrag = (event) => event.preventDefault();

    scroller.addEventListener('wheel', handleWheel, { passive: false });
    scroller.addEventListener('pointerdown', handlePointerDown);
    scroller.addEventListener('pointermove', handlePointerMove);
    scroller.addEventListener('pointerup', handlePointerUp);
    scroller.addEventListener('pointercancel', handlePointerUp);
    scroller.addEventListener('click', handleClickCapture, true);
    scroller.addEventListener('dragstart', preventNativeDrag);
    return () => {
      window.clearTimeout(snapTimer);
      scroller.removeEventListener('wheel', handleWheel);
      scroller.removeEventListener('pointerdown', handlePointerDown);
      scroller.removeEventListener('pointermove', handlePointerMove);
      scroller.removeEventListener('pointerup', handlePointerUp);
      scroller.removeEventListener('pointercancel', handlePointerUp);
      scroller.removeEventListener('click', handleClickCapture, true);
      scroller.removeEventListener('dragstart', preventNativeDrag);
    };
  }, []);

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}
