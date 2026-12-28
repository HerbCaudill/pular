import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"

/** Phrases, each over its translation. */
export function Phrases(
  /** What to show. */
  { block, path }: Props,
) {
  return (
    <dl className={cn("my-4 book-words", block.rows.length > 7 && "columns-[17rem] gap-x-8")}>
      {block.rows.map(([pular, english], index) => (
        <div key={index} id={blockAnchor(path, index)} className="break-inside-avoid pb-2">
          <dt lang="ff" className="font-bold">
            <InlineText source={pular} />
          </dt>
          <dd className="font-light italic">
            <InlineText source={english} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

type Props = {
  /** The phrases. */
  block: BlockOf<"phrases">
  /** Where they sit in the chapter. */
  path: string
}
