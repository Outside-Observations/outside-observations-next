// Clickable bits (tags, Source/Author) sit inside the archive row link:
// these keep their clicks, keys and presses from opening the entry and
// from the row's scroll / analytics handlers.

export function stopRowEvent(event) {
  event.preventDefault();
  event.stopPropagation();
}

export function stopPropagationOnly(event) {
  event.stopPropagation();
}

export const rowSafePressHandlers = {
  onMouseDown: stopPropagationOnly,
  onPointerDown: stopPropagationOnly,
};

export function activateOnKey(event, action) {
  if (event.key === 'Enter' || event.key === ' ') {
    stopRowEvent(event);
    action();
  }
}
