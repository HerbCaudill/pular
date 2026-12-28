import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"

/** A little drawing that marks a section or a kind of note. */
export function Icon(
  /** What to show. */
  { name, className, style }: Props,
) {
  return (
    <img
      src={urls[`../../art/icon-${name}.svg`]}
      alt=""
      className={cn("h-7", className)}
      style={style}
    />
  )
}

const urls = import.meta.glob<string>("../../art/icon-*.svg", {
  query: "?url",
  import: "default",
  eager: true,
})

/** The little drawings there are. */
export type IconName =
  | "book"
  | "chicken"
  | "cow"
  | "hut"
  | "key"
  | "lightbulb"
  | "mug"
  | "orange"
  | "pencil"
  | "speech"

type Props = {
  /** Which drawing. */
  name: IconName
  /** Classes that set its size. */
  className?: string
  /** Styles that set its size, when it is worked out. */
  style?: CSSProperties
}
