import type { Markup } from "@/content/types"
import { InlineText } from "./InlineText"

/** What to do in an exercise. */
export function Instructions(
  /** What to show. */
  { source }: Props,
) {
  return (
    <p className="my-3 flex gap-2.5 font-sans text-base leading-normal">
      <span className="bg-foreground mt-2 size-2 shrink-0" />
      <span>
        <InlineText source={source} />
      </span>
    </p>
  )
}

type Props = {
  /** The instructions. */
  source: Markup
}
