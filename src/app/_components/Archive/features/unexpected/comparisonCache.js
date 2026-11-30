/**
 * Generated texts of Unexpected Connections, kept per image pair for the
 * visit (module memory). Opening one of the images and coming back shows
 * the same text at once instead of paying for a new AI call and replaying
 * the writing animation. The request also survives leaving the page: a text
 * still on its way when an image is opened is there on return.
 * A request for a newer pair (Refresh) aborts the older one, so a late
 * answer can never land under the new images.
 */
const MAX_CACHED_PAIRS = 20;
const texts = new Map();
let inflight = null; // { key, controller, promise }

export function getPairKey(payload) {
  const first = payload?.item1?.id;
  const second = payload?.item2?.id;
  return first && second ? `${first}|${second}` : null;
}

export function getCachedComparison(key) {
  return key ? texts.get(key) ?? null : null;
}

function remember(key, text) {
  texts.set(key, text);
  if (texts.size > MAX_CACHED_PAIRS) {
    texts.delete(texts.keys().next().value);
  }
}

export function requestComparison(key, payload) {
  if (texts.has(key)) return Promise.resolve(texts.get(key));
  if (inflight?.key === key) return inflight.promise;
  if (inflight) inflight.controller.abort();

  const controller = new AbortController();
  const promise = fetch('/api/compare-items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: controller.signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.error ?? 'Failed to load comparison.');
      }
      const responseData = await response.json();
      const text =
        typeof responseData === 'string'
          ? responseData
          : responseData?.similarity ?? responseData?.analysis ?? null;
      if (text) remember(key, text);
      return text;
    })
    .finally(() => {
      if (inflight?.key === key) inflight = null;
    });

  inflight = { key, controller, promise };
  return promise;
}
