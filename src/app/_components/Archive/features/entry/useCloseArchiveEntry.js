'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { readEntryReturn } from '@/app/_components/Archive/state/entryReturnPath';

/**
 * Leaves an archive entry, for the backdrop click and "Return to Archive".
 * Opened from another archive page (Unexpected Connections...): goes back
 * there through the history, past the entries browsed since with the
 * arrows, which restores the page as it was (Unexpected Connections draws a
 * new pair on every render, a fresh visit would show another pair).
 * Otherwise the archive index, whose list, filters and scroll position are
 * kept.
 */
export function useCloseArchiveEntry() {
  const router = useRouter();

  return useCallback(() => {
    const entryReturn = readEntryReturn();
    if (entryReturn) {
      if (entryReturn.steps === 0) {
        router.back();
      } else {
        window.history.go(-(entryReturn.steps + 1));
      }
      return;
    }

    const view = new URLSearchParams(window.location.search).get('view');
    router.push(view ? `/archive?view=${view}` : '/archive');
  }, [router]);
}
