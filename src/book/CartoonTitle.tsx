import type { BlockOf } from "@/content/types"
import { InlineText } from "./InlineText"

/** The black bar over a cartoon or a story, with a part for each scene. */
export function CartoonTitle(
  /** What to show. */
  { block }: Props,
) {
  return (
    <div className="mt-10 mb-3 flex flex-col gap-1 @2xl:flex-row @2xl:gap-3">
      {block.parts.map((part, index) => (
        <p
          key={index}
          className="bg-foreground font-condensed text-background flex-1 px-2.5 py-1 text-base"
        >
          <b lang="ff" className="weight-subheading font-sans text-base">
            <InlineText source={part.pular} />
          </b>
          {part.english && (
            <>
              {" "}
              <span className="font-light">
                (<InlineText source={part.english} />)
              </span>
            </>
          )}
        </p>
      ))}
    </div>
  )
}

type Props = {
  /** The title. */
  block: BlockOf<"cartoon-title">
}
