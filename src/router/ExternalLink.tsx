import type { ComponentProps } from "react"

/** A link to something other than the book's pages, which opens in a new tab. */
export function ExternalLink(
  /** Anything an anchor accepts, with an address. */
  { href, ...props }: Props,
) {
  return <a href={href} target="_blank" rel="noreferrer" {...props} />
}

type Props = Omit<ComponentProps<"a">, "href"> & {
  /** The file or site to open. */
  href: string
}
