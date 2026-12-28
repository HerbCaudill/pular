import { useSyncExternalStore } from "react"
import { routeStore } from "./routeStore"

/** Follow the current route. */
export function useRoute() {
  return useSyncExternalStore(routeStore.subscribe, routeStore.get)
}
