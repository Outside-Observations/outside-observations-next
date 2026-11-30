"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useArchiveEntriesSafe } from '@/app/_components/Archive/providers/ArchiveEntriesProvider';
import { useArchiveViewToggleState } from '@/app/_components/Archive/features/list/useArchiveViewToggleState';
import styles from '@app/_assets/layout/nav.module.css';

export default function ArchiveViewToggle({ className, initialExternalView = 'images' }) {
  const archiveContext = useArchiveEntriesSafe();
  const pathname = usePathname();
  const { currentView, hasActiveFilters, activeFilterLabel, handleSetView, handleClearFilters } = useArchiveViewToggleState({
    archiveContext,
    initialExternalView,
    pathname,
  });
  // The server cannot know the stored view: it used to render "Images" as
  // selected for everyone, so visitors who picked List saw the wrong button
  // selected (and clicks doing nothing) until the page had loaded. No button
  // shows as selected until the stored view is known.
  const [isReady, setIsReady] = useState(false);
  useEffect(() => setIsReady(true), []);
  const pressed = (view) => (isReady ? currentView === view : undefined);

  return (
    <>
      <div className={className}>
        <p>View: </p>
        <button
          type="button"
          aria-pressed={pressed('images')}
          className={styles.archiveViewToggleButton}
          onClick={() => handleSetView('images')}
        >
          Images
        </button>
      <button
        type="button"
        aria-pressed={pressed('list')}
        className={styles.archiveViewToggleButton}
        onClick={() => handleSetView('list')}
      >
        List
      </button>
      </div>
      {hasActiveFilters && activeFilterLabel ? (
        <p className={styles.navBubble}>{activeFilterLabel}</p>
      ) : null}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleClearFilters}
          className={`${styles.archiveViewToggleButton} ${styles.navBubble}`}
        >
          Clear
        </button>
      )}
    </>
  );
}


