'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// One-value filters picked from an entry (a tag, an artist). Only one is
// active at a time, and each has its own URL param on /archive.
export const ARCHIVE_FACETS = {
  tag: { param: 'tag', label: 'Tag' },
  artist: { param: 'artist', label: 'Artist' },
};
const FACET_TYPES = Object.keys(ARCHIVE_FACETS);

// URLSearchParams writes spaces as "+" (?artist=Ken+Unsworth), like the URL
// sync below, instead of encodeURIComponent's "%20"
export function buildArchiveFacetUrl(type, value) {
  const params = new URLSearchParams({ [ARCHIVE_FACETS[type].param]: value });
  return `/archive?${params.toString()}`;
}

// "Tag: Stone", "Artist: Kat Schurov" (header bubble next to Clear)
export function getFacetLabel(facet) {
  if (!facet || !ARCHIVE_FACETS[facet.type]) return null;
  return `${ARCHIVE_FACETS[facet.type].label}: ${facet.name ?? facet.value}`;
}

function readFacetFromUrl() {
  const params = new URLSearchParams(window.location.search);
  for (const type of FACET_TYPES) {
    const value = params.get(ARCHIVE_FACETS[type].param)?.trim();
    if (value) {
      // A tag param may be a slug, resolved to its name by the server
      return { type, value, name: type === 'artist' ? value : null };
    }
  }
  return null;
}

/**
 * The active facet filter: { type, value, name }. `value` is what the URL
 * and the server use (a tag slug or name, an artist as written in
 * Source/Author), `name` what the header shows. It lives in memory with the
 * rest of the archive state, so it survives opening and closing entries,
 * and mirrors itself in the /archive URL so a filtered view can be shared.
 */
export function useArchiveFacetFilter({ pathname }) {
  const [selectedFacet, setSelectedFacet] = useState(null);
  const readUrlOnceRef = useRef(false);
  // Facet read from the URL whose state update is still pending
  const pendingUrlFacetRef = useRef(null);

  // Landing on /archive?tag=… or ?artist=… (shared link, reload)
  useEffect(() => {
    if (readUrlOnceRef.current || pathname !== '/archive') return;
    readUrlOnceRef.current = true;
    const fromUrl = readFacetFromUrl();
    if (fromUrl) {
      pendingUrlFacetRef.current = fromUrl;
      setSelectedFacet(fromUrl);
    }
  }, [pathname]);

  // Keep the /archive URL in step with the filter, without touching ?search
  useEffect(() => {
    if (pathname !== '/archive') return;
    if (selectedFacet) pendingUrlFacetRef.current = null;
    if (pendingUrlFacetRef.current) return;

    const params = new URLSearchParams(window.location.search);
    let changed = false;
    for (const type of FACET_TYPES) {
      const { param } = ARCHIVE_FACETS[type];
      const wanted = selectedFacet?.type === type ? selectedFacet.value : null;
      if (params.get(param) === wanted) continue;
      if (wanted) params.set(param, wanted);
      else params.delete(param);
      changed = true;
    }
    if (changed) {
      const query = params.toString();
      window.history.replaceState(window.history.state, '', query ? `/archive?${query}` : '/archive');
    }
  }, [pathname, selectedFacet]);

  const applyFacet = useCallback((facet) => {
    if (!facet?.value || !ARCHIVE_FACETS[facet.type]) return;
    setSelectedFacet({ type: facet.type, value: facet.value, name: facet.name ?? null });
  }, []);

  const clearFacet = useCallback(() => {
    setSelectedFacet(null);
  }, []);

  // Fills in the display name once the server has resolved a URL-only value
  const setFacetName = useCallback((type, value, name) => {
    if (!name) return;
    setSelectedFacet((prev) =>
      prev && prev.type === type && prev.value === value && prev.name !== name
        ? { ...prev, name }
        : prev
    );
  }, []);

  return { selectedFacet, applyFacet, clearFacet, setFacetName };
}
