import { offsetIn } from "./offsetIn"

/** Keep what the reader is looking at still while text is added, resized or set in another font. */
export function holdPlace(
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** What the reader was brought to, if it is something in particular. */
  target: Element | undefined,
  /** Called when the reader scrolls. */
  onScroll: () => void,
) {
  let held = hold(scroller, target ?? firstInView(scroller))
  // until the reader moves, what they were brought to is what counts
  let placed: number | undefined = scroller.scrollTop

  const settle = () => {
    if (!held.element.isConnected) held = hold(scroller, firstInView(scroller))
    const offset = offsetIn(scroller, held.element)
    if (Math.abs(offset - held.offset) < 0.5) return
    const before = scroller.scrollTop
    scroller.scrollTop += offset - held.offset
    const moved = scroller.scrollTop - before
    // not simply the new position, which may include scrolling that hasn't been reported yet
    if (placed !== undefined) placed += moved
    // browsers round scroll positions, so keep count of what is left over
    held = { ...held, offset: held.offset + moved }
  }

  const follow = () => {
    settle()
    if (placed !== undefined && Math.abs(scroller.scrollTop - placed) < 1) return
    placed = undefined
    held = hold(scroller, firstInView(scroller))
    onScroll()
  }

  // both run before the page is painted, so a shift is never seen; new chapters are caught at once,
  // before a click can land on text that is about to move
  const resizes = new ResizeObserver(settle)
  const additions = new MutationObserver(settle)
  const page = scroller.firstElementChild
  if (page) {
    resizes.observe(page)
    additions.observe(page, { childList: true })
  }
  scroller.addEventListener("scroll", follow)
  return {
    /** Catch up with any change that the observers haven't reported yet. */
    settle,
    /** Hold what is in view from now on, rather than what the reader was brought to. */
    holdView: () => {
      settle()
      const rounding = offsetIn(scroller, held.element) - held.offset
      const { element, offset } = hold(scroller, firstInView(scroller))
      held = { element, offset: offset - rounding }
    },
    /** Stop. */
    release: () => {
      resizes.disconnect()
      additions.disconnect()
      scroller.removeEventListener("scroll", follow)
    },
  }
}

/** Note where an element is, or where its table is if it is in a heading that stays in view. */
const hold = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Something in it. */
  element: Element,
) => {
  const steady = element.closest(HELD)?.parentElement ?? element
  return { element: steady, offset: offsetIn(scroller, steady) }
}

/** The first thing at the top of the view, looking inside anything too tall to pin down a place. */
function firstInView(
  /** The element that scrolls. */
  scroller: HTMLElement,
): Element {
  const { top, height } = scroller.getBoundingClientRect()
  let found: Element = scroller.firstElementChild ?? scroller
  for (;;) {
    const box = found.getBoundingClientRect()
    if (box.top >= top || box.height < height / 4) return found
    const inside = [...found.children].find(
      child => !child.matches(HELD) && child.getBoundingClientRect().bottom > top,
    )
    if (!inside) return found
    found = inside
  }
}

/**
 * A table's headings that stay in view as it scrolls. Holding on to them would push the page along
 * every time the reader scrolled.
 */
const HELD = "[data-sticky-head]"
