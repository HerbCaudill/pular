import { useLayoutEffect, useState, type RefObject } from "react"

/**
 * How a table's column headings can be held in view. While the table is no wider than its box, CSS
 * can hold them. Once it scrolls sideways, this gives how far the page scrolls before the headings
 * reach where they are held (`from`) and how far they are then carried down (`travel`).
 */
export function useHeldHeadings(
  /** The box, whose only child is the table. */
  box: RefObject<HTMLElement | null>,
  /** Whether the table has headings to hold. */
  enabled: boolean,
) {
  const [from, setFrom] = useState(0)
  // unset while the table fits
  const [travel, setTravel] = useState<number>()

  useLayoutEffect(() => {
    const element = box.current
    const table = element?.firstElementChild
    if (!enabled || !element || !(table instanceof HTMLTableElement)) return
    /** Look again at the sizes. */
    const measure = () => {
      const head = table.tHead
      const body = table.tBodies[0]
      if (!head || !body || table.offsetWidth <= element.clientWidth) return setTravel(undefined)
      // the rows under the headings are never moved, unlike the headings themselves
      const top = body.getBoundingClientRect().top - element.getBoundingClientRect().top
      // they are carried from the same short way below the top as where CSS would hold them
      const gap = parseFloat(getComputedStyle(head).getPropertyValue("--held-gap"))
      setFrom(top - head.offsetHeight - gap)
      setTravel(body.offsetHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    observer.observe(table)
    return () => observer.disconnect()
  }, [box, enabled])

  return travel === undefined ? undefined : { from, travel }
}
