import { useLayoutEffect, useRef, type RefObject } from "react"
import { findSection } from "./findSection"
import { holdPlace } from "./holdPlace"
import { offsetIn } from "./offsetIn"
import { readingLine } from "./readingLine"
import { routeStore } from "./routeStore"
import { scrollMemory } from "./scrollMemory"
import type { Route } from "./types"
import { useRoute } from "./useRoute"

/**
 * Start each page or part of the book at its top or at the element its address names, and go back to
 * where it was left. As the reader scrolls into another part or section, the address follows.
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
    const part = findPart(element, path)
    const target = hash ? document.getElementById(`${path.slice(1)}/${hash}`) : null
    const left = retyped ? 0 : scrollMemory.recall(memoryKey(route))

    const arriving = left === undefined && target
    if (arriving) target.scrollIntoView({ block: "start" })
    else element.scrollTop = startOf(element, path) + (left ?? 0)

    // a heading needs no mark: it lands at the top, where the reader is already looking
    if (arriving && !target.matches("h1, h2, h3, h4, h5, h6")) target.dataset.arrived = ""
    const unmark = () => delete target?.dataset.arrived
    const timer = setTimeout(unmark, 2500)
    if (part && target) routeStore.mark(findSection(element, part, { arrivedAt: target }))

    let looking: ReturnType<typeof setTimeout> | undefined
    const look = () => {
      // or a look made at once would leave one waiting, and the next scroll would start another
      clearTimeout(looking)
      looking = undefined
      followReading(element)
    }
    const place = holdPlace(element, arriving ? target : part, () => {
      // Another part is followed at once, since the reader's place is remembered within it. Sections
      // can wait: finding them is more work, and Safari refuses more than 100 changes of address in
      // 10 seconds.
      const reading = partInView(element)?.dataset.address
      if (reading && reading !== route.path) look()
      else looking ??= setTimeout(look, LOOK_AFTER)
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
      clearTimeout(looking)
      unmark()
      place.release()
      unsubscribe()
      window.removeEventListener("pagehide", remember)
    }
  }, [scroller, arrival])
}

/** Change the address and the marked section to match what the reader has scrolled to. */
const followReading = (
  /** The element that scrolls. */
  scroller: HTMLElement,
) => {
  const part = partInView(scroller)
  const path = part?.dataset.address
  if (!part || !path) return
  const route = routeStore.get()
  const section = findSection(scroller, part, { marked: route.section })
  const href = section ? `${path}#${section}` : path
  if (href !== (route.hash ? `${route.path}#${route.hash}` : route.path)) routeStore.follow(href)
}

/** What a visit's place is remembered under. */
const memoryKey = (
  /** The visit. */
  { visit, path }: Route,
) => `${visit}${path}`

/** The parts of the book on the page: the cover and overview, and the chapters. */
const bookParts = (
  /** The element that scrolls. */
  scroller: HTMLElement,
) => [...scroller.querySelectorAll<HTMLElement>("[data-address]")]

/** The part of the book at an address, if it is one. */
const findPart = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Such as `/food`. */
  path: string,
) => bookParts(scroller).find(({ dataset }) => dataset.address === path)

/** How far down a page starts: a part of the book follows the ones before it. */
const startOf = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Such as `/food`. */
  path: string,
) => {
  const part = findPart(scroller, path)
  return part ? offsetIn(scroller, part) : 0
}

/** The part being read: the last one to have started above the reading line. */
const partInView = (
  /** The element that scrolls. */
  scroller: HTMLElement,
) => {
  const line = readingLine(scroller)
  return bookParts(scroller).findLast(part => offsetIn(scroller, part) <= line)
}

/** How long after the reader scrolls to look for the section they are in, in milliseconds. */
const LOOK_AFTER = 150
