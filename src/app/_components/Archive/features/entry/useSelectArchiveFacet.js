'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { useArchiveEntriesSafe } from '@/app/_components/Archive/providers/ArchiveEntriesProvider';
import { buildArchiveFacetUrl } from '@/app/_components/Archive/state/useArchiveFacetFilter';

/**
 * Returns pick({ type, value, name }): filters the archive by a tag or an
 * artist. Goes through the archive provider when there is one, otherwise
 * opens the filtered archive URL.
 */
export function useSelectArchiveFacet() {
  const archive = useArchiveEntriesSafe();
  const router = useRouter();

  return useCallback((facet) => {
    if (!facet?.value) return;
    if (archive?.selectFacet) {
      archive.selectFacet(facet);
    } else {
      router.push(buildArchiveFacetUrl(facet.type, facet.value));
    }
  }, [archive, router]);
}
