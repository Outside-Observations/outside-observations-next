'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';

import { useRadioIframe } from '@/app/_components/shared/RadioIframeProvider';
import { trackNavClick, trackOutboundClick, trackRadioOpen } from '@/app/_helpers/analytics/gtag';
import navStyles from '@app/_assets/layout/nav.module.css';
import styles from '@app/_assets/archive/archive-entry.module.css';

const SHOP_URL = 'https://shop.outsideobservations.com/';

// The main OO sections, as in the header (Labs items listed flat)
const MENU_ITEMS = [
  { label: 'Archive', href: '/archive', section: 'archive' },
  { label: 'Editorial', href: '/writings', section: 'writings' },
  { label: 'Radio', radio: true },
  { label: 'Unexpected Connections', href: '/archive/unexpected-connections', section: 'unexpected_connections' },
  { label: 'Shop', href: SHOP_URL, external: true, section: 'shop' },
  { label: 'Work with us', href: '/lab', section: 'work_with_us' },
];

/**
 * "Menu" next to "Return to Archive" on an entry: a compact dropdown of
 * the main sections, since the site header is hidden behind the entry.
 * Closes on a click outside, Escape or a pick.
 */
export default function ArchiveEntryMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const menuId = useId();
  const { openRadio, isOpen: isRadioOpen } = useRadioIframe();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleRadio = (event) => {
    setIsOpen(false);
    if (isRadioOpen) return;
    trackRadioOpen();
    const rect = event.currentTarget.getBoundingClientRect();
    openRadio({ top: rect.top, right: rect.right, left: rect.left, height: rect.height });
  };

  return (
    <div className={styles.archiveEntryMenu} ref={containerRef} data-open={isOpen}>
      <button
        type="button"
        className={styles.archiveEntryTopButton}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        Menu
        <span className={navStyles.navDropdownChevron} aria-hidden="true" />
      </button>
      <ul className={styles.archiveEntryMenuList} id={menuId} hidden={!isOpen}>
        {MENU_ITEMS.map((item) => (
          <li key={item.label}>
            {item.radio ? (
              <button type="button" className={styles.archiveEntryMenuItem} onClick={handleRadio}>
                {item.label}
              </button>
            ) : item.external ? (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className={styles.archiveEntryMenuItem}
                onClick={() => {
                  setIsOpen(false);
                  trackOutboundClick(item.section, item.href);
                }}
              >
                {item.label}
              </a>
            ) : (
              <Link
                href={item.href}
                className={styles.archiveEntryMenuItem}
                data-transition="nav"
                onClick={() => {
                  setIsOpen(false);
                  trackNavClick(item.section, 'same_page');
                }}
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
