import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf } from "@/content/types"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** The hard words of a story, explained beside it. */
export function Gloss(
  /** What to show. */
  { block, path }: Props,
) {
  const address = useAddress()
  return (
    <aside className="book-margin">
      <ul className="columns-[13rem] gap-x-6 font-light italic">
        {block.entries.map((entry, index) => (
          <li
            key={index}
            id={address(blockAnchor(path, index))}
            className="mb-1 break-inside-avoid pl-3 -indent-3"
          >
            <InlineText source={entry} />
          </li>
        ))}
      </ul>
    </aside>
  )
}

type Props = {
  /** The words. */
  block: BlockOf<"gloss">
  /** Where they sit in the chapter. */
  path: string
}
