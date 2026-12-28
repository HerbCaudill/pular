import type { Route } from "./types"

/** The current route and the ways to change or follow it. */
export const routeStore = {
  /** The current route. */
  get: () => current,
  /** Call back whenever the route changes. */
  subscribe: (
    /** What to call. */
    listener: () => void,
  ) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  /** Go to an address within the app. */
  go: (
    /** Such as `/food#the-stative`. */
    href: string,
    /** Take the place of the current visit instead of following it. */
    { replace = false }: { replace?: boolean } = {},
  ) => {
    const state = { visit: replace ? current.visit : crypto.randomUUID() }
    if (replace) history.replaceState(state, "", href)
    else history.pushState(state, "", href)
    refresh()
  },
  /** Change the address to match what the reader has scrolled to, without taking them anywhere. */
  follow: (
    /** Such as `/food#the-stative`. */
    href: string,
  ) => {
    history.replaceState(history.state, "", href)
    refresh({ arrived: false })
  },
  /** Say which section is being read, when the address names something within it. */
  mark: (
    /** As in the chapter's outline, such as `the-stative`. */
    section: string,
  ) => {
    if (section === current.section) return
    current = { ...current, section }
    notify()
  },
  /** Go back to where the reader was, or to the contents if they arrived here directly. */
  leave: () => {
    if (current.visit === "first") routeStore.go("/")
    else history.back()
  },
}

/** Read the browser's address as a route. */
function readRoute(
  /** See `Route`. */
  arrival: number,
): Route {
  const hash = location.hash.slice(1)
  return {
    path: location.pathname.replace(/(.)\/+$/, "$1"),
    query: new URLSearchParams(location.search).get("q") ?? "",
    hash,
    section: hash,
    visit: history.state?.visit ?? "first",
    arrival,
  }
}

/** Re-read the address and tell whoever is listening. */
function refresh(
  /** Whether the address takes the reader somewhere, or only says where they are. */
  { arrived = true }: { arrived?: boolean } = {},
) {
  current = readRoute(current.arrival + (arrived ? 1 : 0))
  notify()
}

/** Tell whoever is listening. */
function notify() {
  for (const listener of listeners) listener()
}

let current = readRoute(0)
const listeners = new Set<() => void>()

window.addEventListener("popstate", () => refresh())

// otherwise the browser goes to the address's heading after `useScrollToRoute` has put the page back
history.scrollRestoration = "manual"
