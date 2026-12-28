import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** Example sentences lined up with their translations. */
export function Examples(
  /** What to show. */
  { block, path }: Props,
) {
  const address = useAddress()
  const wide = block.columns.length > 2
  return (
    <div data-sideways className={cn("my-4 overflow-x-auto @xl:ml-8", wide && "@xl:ml-4")}>
      <table className="book-words">
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index} id={address(blockAnchor(path, index))}>
              {row.map((cell, column) => {
                const brace = cell === "{" || cell === "}"
                const pular = block.columns[column] === "pular"
                return (
                  <td
                    key={column}
                    lang={pular && !brace ? "ff" : undefined}
                    className={cn(
                      "py-1 pr-5 align-top",
                      !pular && "font-light italic",
                      !wide && column === 0 && row.length > 1 && "w-[45%] @xl:w-auto @xl:min-w-52",
                      brace && "pr-2 align-middle font-serif text-4xl font-normal",
                    )}
                  >
                    <InlineText source={cell} />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

type Props = {
  /** The examples. */
  block: BlockOf<"examples">
  /** Where they sit in the chapter. */
  path: string
}
