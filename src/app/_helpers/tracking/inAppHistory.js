/**
 * The page visited before the current one, within this tab's session of the
 * site (null after a full load or on a first visit). Lets a "back" control
 * use the browser history, which restores the previous page and its scroll
 * position, only when that page really is part of the site.
 * Kept in module memory on purpose: a reload starts the history over.
 */
let previousPathname = null;
let currentPathname = null;

const ARTICLE_PATH = /^\/writings\/[^/]+$/;

export function recordInAppNavigation(pathname) {
  if (!pathname || pathname === currentPathname) return;
  // The Editorial reader rewrites the URL while scrolling into the next
  // article: that is still the same page, not a new step in the history
  const isReaderScroll =
    ARTICLE_PATH.test(pathname) && currentPathname && ARTICLE_PATH.test(currentPathname);
  if (!isReaderScroll) {
    previousPathname = currentPathname;
  }
  currentPathname = pathname;
}

export function getPreviousPathname() {
  return previousPathname;
}
