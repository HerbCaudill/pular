/**
 * How far down what scrolls, in pixels from its start, a heading must have come for what it heads to
 * count as being read. It is near the top, where a link leaves the heading it goes to.
 */
export function readingLine(
  /** The element that scrolls. */
  scroller: HTMLElement,
) {
  return scroller.scrollTop + Math.min(scroller.clientHeight / 4, 128)
}
