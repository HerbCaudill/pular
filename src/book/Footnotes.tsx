import type { Chapter } from "@/content/types"
import { Link } from "@/router/Link"
import { InlineText } from "./InlineText"

/** A chapter's footnotes, each with a way back to where it was mentioned. */
export function Footnotes(
  /** What to show. */
  { chapter: { id, footnotes = [] } }: Props,
) {
  return (
    <section aria-label="Footnotes" className="border-line mt-14 border-t pt-4">
      <ol className="book-numbered font-condensed text-base leading-snug">
        {footnotes.map((note, index) => (
          <li key={index} id={`${id}/fn-${index + 1}`} className="mb-2">
            <InlineText source={note} />{" "}
            <Link
              href={`/${id}#fnref-${index + 1}`}
              aria-label={`Back to footnote ${index + 1} in the text`}
              className="book-link"
            >
              ↩{"\uFE0E"}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

type Props = {
  /** The chapter. */
  chapter: Chapter
}
