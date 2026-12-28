import type { Markup } from "@/content/types"
import { InlineText } from "./InlineText"

/** An example answer in handwriting over its dotted line, or just the line. */
export function Written(
  /** What to show. */
  { source }: Props,
) {
  return (
    <span className="book-answer-line font-hand block min-h-9 px-1 py-1 text-2xl leading-none">
      <InlineText source={source} />
    </span>
  )
}

type Props = {
  /** What is written, if anything. */
  source: Markup
}
