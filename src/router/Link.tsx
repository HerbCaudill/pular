import type { ComponentProps, MouseEvent } from "react"
import { routeStore } from "./routeStore"

/** A link that stays inside the app, while new-tab clicks still work. */
export function Link(
  /** Anything an anchor accepts, with an address such as `/food#the-stative`. */
  { href, onClick, ...props }: Props,
) {
  const follow = (
    /** The click. */
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    onClick?.(event)
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (event.defaultPrevented || modified || event.button !== 0) return
    event.preventDefault()
    routeStore.go(href)
  }
  return <a href={href} onClick={follow} {...props} />
}

type Props = Omit<ComponentProps<"a">, "href"> & {
  /** Where to go. */
  href: string
}
