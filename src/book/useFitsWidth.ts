import { useLayoutEffect, useState, type RefObject } from "react"

/** Is what a box holds no wider than the box? It answers yes until it has something to measure. */
export function useFitsWidth(
  /** The box, whose only child is measured. */
  box: RefObject<HTMLElement | null>,
  /** Whether anyone needs to know. */
  enabled: boolean,
) {
  const [fits, setFits] = useState(true)

  useLayoutEffect(() => {
    const element = box.current
    const content = element?.firstElementChild
    if (!enabled || !element || !(content instanceof HTMLElement)) return
    const measure = () => setFits(content.offsetWidth <= element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    observer.observe(content)
    return () => observer.disconnect()
  }, [box, enabled])

  return fits
}
