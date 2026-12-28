import type { Markup } from "@/content/types"
import { InlineText } from "./InlineText"

/** An example answer in handwriting over its dotted line, or just the line. */
export function Written(
  /** What to show. */
  { source }: Props,
) {
  return (
    <span className="border-line font-hand block min-h-9 border-b-2 border-dotted px-1 text-2xl leading-8">
      <InlineText source={source} />
    </span>
  )
}

type Props = {
  /** What is written, if anything. */
  source: Markup
}
