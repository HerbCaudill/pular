import { useLayoutEffect, useRef, type RefObject } from "react"
import { holdPlace } from "./holdPlace"
import { offsetIn } from "./offsetIn"
import { routeStore } from "./routeStore"
import { scrollMemory } from "./scrollMemory"
import type { Route } from "./types"
import { useRoute } from "./useRoute"

/**
 * Start each page or chapter at its top or at the element its address names, and go back to where
 * it was left. As the reader scrolls into another chapter, the address follows.
 */
export function useScrollToRoute(
  /** The element that scrolls. */
  scroller: RefObject<HTMLElement | null>,
) {
  const { arrival } = useRoute()
  const shown = useRef({ visit: "", query: "" })

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    let route = routeStore.get()
    const { path, hash, query, visit } = route
    // typing more of a search stays on the same visit but shows new results
    const retyped = shown.current.visit === visit && shown.current.query !== query
    shown.current = { visit, query }
    const chapter = findChapterElement(element, path)
    const target = hash ? document.getElementById(`${path.slice(1)}/${hash}`) : null
    const left = retyped ? 0 : scrollMemory.recall(memoryKey(route))

    const arriving = left === undefined && target
    if (arriving) target.scrollIntoView({ block: "start" })
    else element.scrollTop = startOf(element, path) + (left ?? 0)

    // a heading needs no mark: it lands at the top, where the reader is already looking
    if (arriving && !target.matches("h1, h2, h3, h4, h5, h6")) target.dataset.arrived = ""
    const unmark = () => delete target?.dataset.arrived
    const timer = setTimeout(unmark, 2500)

    const place = holdPlace(element, arriving ? target : chapter, () => {
      const reading = chapterInView(element)
      if (reading && `/${reading.id}` !== route.path) routeStore.follow(`/${reading.id}`)
    })
    // the distance that was remembered only leads to the same text once its fonts have arrived
    let leaving = false
    if (left !== undefined) void document.fonts?.ready.then(() => leaving || place.holdView())

    // called as the route changes or the page unloads, while what is being left is still in place
    const remember = () => {
      place.settle()
      scrollMemory.save(memoryKey(route), element.scrollTop - startOf(element, route.path))
    }
    const unsubscribe = routeStore.subscribe(() => {
      const next = routeStore.get()
      if (next.arrival === arrival) route = next
      else remember()
    })
    window.addEventListener("pagehide", remember)

    return () => {
      leaving = true
      clearTimeout(timer)
      unmark()
      place.release()
      unsubscribe()
      window.removeEventListener("pagehide", remember)
    }
  }, [scroller, arrival])
}

/** What a visit's place is remembered under. */
const memoryKey = (
  /** The visit. */
  { visit, path }: Route,
) => `${visit}${path}`

/** The chapters on the page, whose ids are their addresses. */
const chapterElements = (
  /** The element that scrolls. */
  scroller: HTMLElement,
) => [...scroller.querySelectorAll("article[id]")]

/** The chapter at an address, if it is one. */
const findChapterElement = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Such as `/food`. */
  path: string,
) => chapterElements(scroller).find(({ id }) => path === `/${id}`)

/** How far down a page starts: a chapter follows the ones before it. */
const startOf = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Such as `/food`. */
  path: string,
) => {
  const chapter = findChapterElement(scroller, path)
  return chapter ? offsetIn(scroller, chapter) : 0
}

/** The chapter being read: the last one to have started in the top quarter of the view. */
const chapterInView = (
  /** The element that scrolls. */
  scroller: HTMLElement,
) => {
  const line = scroller.scrollTop + scroller.clientHeight / 4
  return chapterElements(scroller).findLast(chapter => offsetIn(scroller, chapter) <= line)
}
