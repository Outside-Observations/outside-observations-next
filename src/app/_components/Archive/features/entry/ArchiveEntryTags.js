'use client';

import { useCallback, useState } from 'react';

import ArchiveTagsPopover from '@/app/_components/Archive/features/entry/ArchiveTagsPopover';
import {
  activateOnKey,
  rowSafePressHandlers,
  stopRowEvent,
} from '@/app/_components/Archive/features/entry/rowSafeEvents';
import { useSelectArchiveFacet } from '@/app/_components/Archive/features/entry/useSelectArchiveFacet';
import {
  DESKTOP_VISIBLE_TAG_COUNT,
  VISIBLE_TAG_COUNT,
  getEntryTags,
} from '@/app/_components/Archive/state/entryTags';
import styles from '@app/_assets/archive/archive-entry-tags.module.css';

/**
 * An entry's tags, collapsed: the first three on mobile, seven on desktop,
 * then "+X others" with the real number left. Both versions are rendered
 * and CSS shows the right one, so there is no layout jump after hydration.
 * Every tag filters the archive by that tag. "+X others" opens a popover
 * with the full list, whose tags filter the same way.
 */
export default function ArchiveEntryTags({ entry }) {
  const selectFacet = useSelectArchiveFacet();
  const [popoverAnchor, setPopoverAnchor] = useState(null);

  const tags = getEntryTags(entry);
  const visible = tags.slice(0, DESKTOP_VISIBLE_TAG_COUNT);
  const mobileHiddenCount = Math.max(tags.length - VISIBLE_TAG_COUNT, 0);
  const desktopHiddenCount = Math.max(tags.length - DESKTOP_VISIBLE_TAG_COUNT, 0);

  const closePopover = useCallback(() => setPopoverAnchor(null), []);

  const pickTag = useCallback((tag) => {
    setPopoverAnchor(null);
    selectFacet({ type: 'tag', value: tag.filterKey, name: tag.name });
  }, [selectFacet]);

  const togglePopover = (anchor) => {
    setPopoverAnchor((current) => (current ? null : anchor));
  };

  // "· +X others", for one breakpoint (the count differs on each)
  const renderMore = (count, breakpointClassName) => {
    if (count <= 0) return null;
    return (
      <span className={`${styles.entryTagsMoreGroup} ${breakpointClassName}`}>
        <span className={styles.entryTagsSeparator} aria-hidden="true">·</span>
        <span
          role="button"
          tabIndex={0}
          aria-haspopup="dialog"
          aria-expanded={popoverAnchor ? 'true' : 'false'}
          className={styles.entryTagsMore}
          onClick={(event) => {
            stopRowEvent(event);
            togglePopover(event.currentTarget);
          }}
          onKeyDown={(event) => {
            const anchor = event.currentTarget;
            activateOnKey(event, () => togglePopover(anchor));
          }}
          {...rowSafePressHandlers}
        >
          +{count} {count === 1 ? 'other' : 'others'}
        </span>
      </span>
    );
  };

  if (visible.length === 0) {
    return <p>–</p>;
  }

  return (
    <>
      <p className={styles.entryTags}>
        <span className={styles.entryTagsNames}>
          {visible.map((tag, index) => (
            <span
              key={tag.filterKey}
              className={index >= VISIBLE_TAG_COUNT ? styles.entryTagDesktopOnly : undefined}
            >
              {index > 0 ? ', ' : ''}
              <span
                role="link"
                tabIndex={0}
                className={styles.entryTag}
                aria-label={`Show archive entries tagged ${tag.name}`}
                onClick={(event) => {
                  stopRowEvent(event);
                  pickTag(tag);
                }}
                onKeyDown={(event) => activateOnKey(event, () => pickTag(tag))}
                {...rowSafePressHandlers}
              >
                {tag.name}
              </span>
            </span>
          ))}
        </span>
        {renderMore(mobileHiddenCount, styles.entryTagsMobileOnly)}
        {renderMore(desktopHiddenCount, styles.entryTagsDesktopOnly)}
      </p>
      {popoverAnchor ? (
        <ArchiveTagsPopover
          tags={tags}
          anchorEl={popoverAnchor}
          onSelect={pickTag}
          onClose={closePopover}
        />
      ) : null}
    </>
  );
}
