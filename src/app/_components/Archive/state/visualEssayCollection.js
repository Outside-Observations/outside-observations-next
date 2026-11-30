/**
 * The photo collection (visual essay) open on the current entry page, shared
 * between its scroller (ArchiveVisualEssayScroller) and the entry arrows,
 * keys and swipe (ArchiveEntryPager): those step through the collection's
 * slides first, and only leave for the next / previous entry at its ends.
 * Slides are the scroller's elements marked data-collection-slide (the
 * optional text, then every image).
 */
let activeScroller = null;
// Last slide an arrow / key aimed at: quick repeated presses build on it
// instead of on the position mid-way through the smooth scroll
let pendingStep = null;
const STEP_SETTLE_MS = 600;

export function setActiveCollection(scroller) {
  activeScroller = scroller;
  pendingStep = null;
  return () => {
    if (activeScroller === scroller) activeScroller = null;
  };
}

function getSlides(scroller) {
  return [...scroller.querySelectorAll('[data-collection-slide]')];
}

function getSlideLeft(scroller, slide) {
  return slide.offsetLeft + slide.offsetWidth / 2 - scroller.clientWidth / 2;
}

// Index of the slide whose centre is closest to the scroller's centre
function getCurrentIndex(scroller, slides) {
  const centre = scroller.scrollLeft + scroller.clientWidth / 2;
  let best = 0;
  let bestDistance = Infinity;
  slides.forEach((slide, index) => {
    const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - centre);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

export function scrollCollectionToSlide(scroller, slide, behavior = 'smooth') {
  if (!scroller || !slide) return;
  scroller.scrollTo({ left: getSlideLeft(scroller, slide), behavior });
}

/** Moves one slide (direction -1 / 1). False at the collection's ends. */
export function stepActiveCollection(direction) {
  if (!activeScroller) return false;
  const slides = getSlides(activeScroller);
  if (slides.length < 2) return false;
  const now = performance.now();
  const base =
    pendingStep && now - pendingStep.at < STEP_SETTLE_MS
      ? pendingStep.index
      : getCurrentIndex(activeScroller, slides);
  const target = base + direction;
  if (target < 0 || target >= slides.length) return false;
  pendingStep = { index: target, at: now };
  scrollCollectionToSlide(activeScroller, slides[target]);
  return true;
}

/** Whether the collection already shows its first (-1) or last (1) slide. */
export function isActiveCollectionAtEnd(direction) {
  if (!activeScroller) return true;
  const slides = getSlides(activeScroller);
  if (slides.length < 2) return true;
  const index =
    pendingStep && performance.now() - pendingStep.at < STEP_SETTLE_MS
      ? pendingStep.index
      : getCurrentIndex(activeScroller, slides);
  return direction < 0 ? index === 0 : index === slides.length - 1;
}

/** Settles a scroller on its nearest slide (after a wheel or drag scroll). */
export function snapCollectionToNearest(scroller) {
  const slides = getSlides(scroller);
  if (slides.length === 0) return;
  scrollCollectionToSlide(scroller, slides[getCurrentIndex(scroller, slides)]);
}
