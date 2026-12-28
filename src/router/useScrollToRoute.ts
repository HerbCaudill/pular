import { useLayoutEffect, useRef, type RefObject } from "react"
import { routeStore } from "./routeStore"
import { scrollMemory } from "./scrollMemory"
import { useRoute } from "./useRoute"

/** Start each page at the top or at the element its address names, and go back to where it was left. */
export function useScrollToRoute(
  /** The element that scrolls. */
  scroller: RefObject<HTMLElement | null>,
) {
  const { path, hash, query, visit } = useRoute()
  const shown = useRef({ visit: "", query: "" })

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    // typing more of a search stays on the same visit but shows new results
    const retyped = shown.current.visit === visit && shown.current.query !== query
    shown.current = { visit, query }
    const target = hash ? document.getElementById(hash) : null
    const left = retyped ? 0 : scrollMemory.recall(`${visit}${path}`)

    const place = () => {
      if (left === undefined && target) target.scrollIntoView({ block: "start" })
      else element.scrollTop = left ?? 0
    }
    place()

    // fonts that arrive late move things, so place it again unless the reader has already moved
    let placed: number | undefined = element.scrollTop
    void document.fonts?.ready.then(() => element.scrollTop === placed && place())

    // a heading needs no mark: it lands at the top, where the reader is already looking
    if (target && left === undefined && !target.matches("h1, h2, h3, h4, h5, h6"))
      target.dataset.arrived = ""
    const settle = () => delete target?.dataset.arrived
    const timer = setTimeout(settle, 2500)

    // called as the route changes or the page unloads, while what is being left is still in place
    const remember = () => scrollMemory.save(`${visit}${path}`, element.scrollTop)
    const unsubscribe = routeStore.subscribe(remember)
    window.addEventListener("pagehide", remember)

    return () => {
      placed = undefined
      clearTimeout(timer)
      settle()
      unsubscribe()
      window.removeEventListener("pagehide", remember)
    }
  }, [scroller, path, hash, query, visit])
}
