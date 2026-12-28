/** Keep a floating bar under something on the page, clear of the edges and a phone's keyboard. */
export function placeUnder(
  /** The bar, which is fixed at the top left of the window. */
  bar: HTMLElement,
  /** What it belongs to. */
  box: Element,
) {
  const place = (
    /** Whether to scroll if there is no room, which only the page itself should do and not the reader. */
    makeRoom = false,
  ) => {
    const { top, bottom, left, right, width: room } = box.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = bar
    const view = window.visualViewport
    const floor = view ? view.offsetTop + view.height : window.innerHeight
    const under = bottom + GAP
    const short = under + height + MARGIN - floor
    if (makeRoom && short > 0 && bottom < floor + height) {
      box.closest("main")?.scrollBy(0, short)
      return place()
    }
    // over it if there is no room beneath, and out of the way while it is out of sight
    const y = under + height > floor ? top - height - GAP : under
    // at the end of a long line, where it hides least of what comes next
    const start = room > width ? right - width : left
    const x = Math.max(MARGIN, Math.min(start, window.innerWidth - MARGIN - width))
    bar.style.transform = `translate(${x}px, ${y}px)`
    const page = box.closest("main")?.getBoundingClientRect()
    bar.style.visibility = page && (bottom < page.top || top > floor) ? "hidden" : "visible"
  }
  const follow = () => place()
  const refit = () => place(true)
  refit()
  const options = { capture: true, passive: true }
  window.addEventListener("scroll", follow, options)
  window.addEventListener("resize", refit)
  window.visualViewport?.addEventListener("resize", refit)
  window.visualViewport?.addEventListener("scroll", follow)
  return () => {
    window.removeEventListener("scroll", follow, options)
    window.removeEventListener("resize", refit)
    window.visualViewport?.removeEventListener("resize", refit)
    window.visualViewport?.removeEventListener("scroll", follow)
  }
}

/** Between the bar and what it belongs to, in pixels. */
const GAP = 4

/** Between the bar and the edge of the window. */
const MARGIN = 8
