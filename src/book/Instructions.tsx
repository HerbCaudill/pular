import type { Markup } from "@/content/types"
import { InlineText } from "./InlineText"

/** What to do in an exercise. */
export function Instructions(
  /** What to show. */
  { source }: Props,
) {
  return (
    <p className="my-3 text-base leading-normal italic">
      <InlineText source={source} />
    </p>
  )
}

type Props = {
  /** The instructions. */
  source: Markup
}
