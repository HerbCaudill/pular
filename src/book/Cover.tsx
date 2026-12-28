import cover from "../../content/cover.json"
import { CoverIncludes } from "./CoverIncludes"
import { Drawing } from "./Drawing"
import { InlineText } from "./InlineText"

/**
 * The cover: its picture, and the words under it. The words grow with the picture, in the proportions
 * of the 2001 cover, but stay large enough to read on a phone. pdf/front.typ sets them as one box instead.
 */
export function Cover(
  /** No external configuration. */
  _props: Props,
) {
  return (
    <div className="@container">
      <div aria-hidden>
        <Drawing name="cover" />
      </div>
      <p className="weight-heading mt-[max(1.5rem,4cqi)] text-center text-[max(1.25rem,3.7cqi)] leading-tight tracking-wide text-balance uppercase">
        <InlineText source={cover.subtitle} />
      </p>
      <CoverIncludes className="book mt-[0.6em] text-center text-[max(1.0625rem,2.7cqi)] leading-[2.1] text-balance" />
    </div>
  )
}

type Props = Record<string, never>
