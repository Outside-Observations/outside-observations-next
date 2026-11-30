'use client';

import { useEffect, useState } from 'react';

import ArchiveEntryMenu from '@/app/_components/Archive/features/entry/ArchiveEntryMenu';
import { useCloseArchiveEntry } from '@/app/_components/Archive/features/entry/useCloseArchiveEntry';
import { readEntryReturn } from '@/app/_components/Archive/state/entryReturnPath';
import styles from '@app/_assets/archive/archive-entry.module.css';

const DEFAULT_LABEL = 'Return to Archive';

// The button leads back where the entry was opened from (useCloseArchiveEntry)
const RETURN_LABELS = [
  { prefix: '/archive/unexpected-connections', label: 'Return to Unexpected Connections' },
  { prefix: '/archive/widline-cadet', label: 'Return to Widline Cadet' },
];

function getReturnLabel() {
  const path = readEntryReturn()?.path;
  return RETURN_LABELS.find(({ prefix }) => path?.startsWith(prefix))?.label ?? DEFAULT_LABEL;
}

/**
 * Top-left controls of an archive entry: the way back (same as a click on
 * the backdrop), named after the page it leads to, and the sections "Menu".
 */
export default function ArchiveEntryTopBar() {
  const closeEntry = useCloseArchiveEntry();
  const [label, setLabel] = useState(DEFAULT_LABEL);

  useEffect(() => {
    // Next tick: the archive layout's ArchiveEntryReturnTracker records the
    // origin in its own effect, which runs after this page's effects
    const timer = window.setTimeout(() => setLabel(getReturnLabel()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={styles.archiveEntryTopBar}>
      <button type="button" className={styles.archiveEntryTopButton} onClick={closeEntry}>
        {label}
      </button>
      <ArchiveEntryMenu />
    </div>
  );
}
