'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import styles from '@app/_assets/archive/archive-entry-tags.module.css';

const GAP = 4;
const MARGIN = 8;

/**
 * Compact popover listing all of an entry's tags, opened from "+X others".
 * Rendered in <body> with fixed positioning, because list cells and the
 * entry bar clip their overflow. Opens below the trigger, or above when
 * there is no room (the entry bar sits at the bottom of the screen).
 * Closes on a click outside, Escape, scroll or resize.
 */
export default function ArchiveTagsPopover({ tags, anchorEl, onSelect, onClose }) {
  const ref = useRef(null);
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    const popover = ref.current;
    if (!popover || !anchorEl) return;
    const anchor = anchorEl.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = popover;
    const left = Math.max(MARGIN, Math.min(anchor.left, window.innerWidth - width - MARGIN));
    const below = anchor.bottom + GAP;
    const top =
      below + height > window.innerHeight - MARGIN
        ? Math.max(MARGIN, anchor.top - height - GAP)
        : below;
    setPosition({ left, top });
    popover.querySelector('button')?.focus({ preventScroll: true });
  }, [anchorEl]);

  useEffect(() => {
    const isInside = (target) =>
      ref.current?.contains(target) || anchorEl?.contains(target);
    const handlePointerDown = (event) => {
      if (!isInside(event.target)) onClose();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        anchorEl?.focus?.({ preventScroll: true });
      }
    };
    const handleScroll = (event) => {
      if (!ref.current?.contains(event.target)) onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', onClose);
    };
  }, [anchorEl, onClose]);

  // React bubbles portal events through the component tree: without this,
  // a click here would also reach the row link that renders the popover.
  const stopTreeEvent = (event) => event.stopPropagation();

  return createPortal(
    <div
      ref={ref}
      className={styles.tagsPopover}
      role="dialog"
      aria-label="All tags"
      style={position ?? { visibility: 'hidden' }}
      onClick={stopTreeEvent}
      onMouseDown={stopTreeEvent}
      onPointerDown={stopTreeEvent}
      onKeyDown={stopTreeEvent}
    >
      <ul className={styles.tagsPopoverList}>
        {tags.map((tag) => (
          <li key={tag.filterKey}>
            <button type="button" className={styles.tagsPopoverTag} onClick={() => onSelect(tag)}>
              {tag.name}
            </button>
          </li>
        ))}
      </ul>
    </div>,
    document.body
  );
}
