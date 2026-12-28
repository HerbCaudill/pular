import type { ReactNode } from "react"

/** On phones, lets a wide cartoon scroll sideways at a readable size, out to the edges of the screen. */
export function SidewaysScroller(
  /** What to show. */
  { children }: Props,
) {
  return (
    <div data-sideways className="-mx-5 overflow-x-auto px-5 @2xl:mx-0 @2xl:px-0">
      <div className="min-w-152 @2xl:min-w-0">{children}</div>
    </div>
  )
}

type Props = {
  /** The cartoon and anything lined up under it. */
  children: ReactNode
}
