import { useCallback, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { routeStore } from "@/router/routeStore"
import { useRoute } from "@/router/useRoute"

/**
 * The search box and the icon that opens it in the sidebar. Below `lg` the box is always in the
 * header bar, so being closed only hides it on wide screens.
 */
export function useSearchBox() {
  const input = useRef<HTMLInputElement>(null)
  const icon = useRef<HTMLButtonElement>(null)
  const searching = useRoute().path === "/search"
  const [asked, setAsked] = useState(false)

  // the box leaves with the results, however the reader left them
  useLayoutEffect(() => {
    if (!searching) setAsked(false)
  }, [searching])

  /** Open the box, ready to type in. */
  const show = useCallback(() => {
    // it has to be on the screen before it can take the cursor
    flushSync(() => setAsked(true))
    input.current?.select()
  }, [])

  /** Close the box, leaving any results, and go back to the icon. */
  const dismiss = useCallback(() => {
    if (routeStore.get().path === "/search") routeStore.leave()
    else setAsked(false)
    icon.current?.focus()
  }, [])

  return { input, icon, open: asked || searching, show, dismiss }
}
