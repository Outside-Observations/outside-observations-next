/**
 * All the tags of an archive entry, in one list: the editorial tags
 * first, then the AI mood tags, without duplicates (case-insensitive).
 * Used wherever the archive shows tags (list rows, entry detail), which
 * now display a single "Tags" column instead of Tags + Mood Tags.
 */
export function getEntryTags(entry) {
  const tags = entry?.metadata?.tags || entry?.tags || [];
  const moodTags = entry?.aiMoodTags || [];
  const seen = new Set();
  const result = [];

  for (const tag of [...tags, ...moodTags]) {
    const name = typeof tag?.name === 'string' ? tag.name.trim() : '';
    const dedupeKey = name.toLowerCase();
    if (!name || seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    // filterKey feeds ?tag=… : the slug, or the name for AI mood tags
    // created without a slug (the archive filter accepts both)
    result.push({ name, filterKey: tag?.slug || name });
  }

  return result;
}

export function getEntryTagNames(entry) {
  return getEntryTags(entry).map((tag) => tag.name);
}

// Tags shown before "+X others": 3 on mobile, where the Tag column is
// narrow, 7 on desktop, where it is wide enough not to look empty
export const VISIBLE_TAG_COUNT = 3;
export const DESKTOP_VISIBLE_TAG_COUNT = 7;
