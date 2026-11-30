'use client';

import {
  activateOnKey,
  rowSafePressHandlers,
  stopRowEvent,
} from '@/app/_components/Archive/features/entry/rowSafeEvents';
import { useSelectArchiveFacet } from '@/app/_components/Archive/features/entry/useSelectArchiveFacet';
import styles from '@app/_assets/archive/archive-entry-tags.module.css';

const HOVER_QUERY = '(hover: hover)';

/**
 * An entry's Source/Author, clickable to filter the archive by that artist
 * (there is no artist field yet, Source/Author stands in for it).
 * In a list row on a touch screen, a tap keeps opening the entry: the
 * author fills most of the row there, so filtering would be too easy to
 * trigger by mistake. Visual essays have no single source and show "–".
 */
export default function ArchiveEntrySource({ entry, inRow = false }) {
  const selectFacet = useSelectArchiveFacet();
  const isVisualEssay = entry?.mediaType === 'visualEssay';
  const source = (entry?.metadata?.source || entry?.source || '').trim();

  if (isVisualEssay || !source) {
    return <p>–</p>;
  }

  const pick = () => selectFacet({ type: 'artist', value: source, name: source });

  return (
    <p>
      <span
        role="link"
        tabIndex={0}
        className={styles.entrySource}
        aria-label={`Show archive entries by ${source}`}
        onClick={(event) => {
          if (inRow && !window.matchMedia(HOVER_QUERY).matches) return;
          stopRowEvent(event);
          pick();
        }}
        onKeyDown={(event) => activateOnKey(event, pick)}
        {...rowSafePressHandlers}
      >
        {source}
      </span>
    </p>
  );
}
