import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, Language, Markup } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** A list of words and their meanings. */
export function Vocabulary(
  /** What to show. */
  { block, path }: Props,
) {
  const address = useAddress()
  if (block.columns.length === 3) return <Forms block={block} path={path} />
  return (
    <dl className={cn("my-4 book-words", block.rows.length > 7 && "columns-[17rem] gap-x-8")}>
      {readingOrder(block).map(({ id, cells: [word, meaning] }) => (
        <div
          key={id}
          id={address(blockAnchor(path, id))}
          className="grid break-inside-avoid grid-cols-[45%_1fr] gap-x-3 py-0.5"
        >
          <dt lang="ff" className="font-bold">
            <InlineText source={word} />
          </dt>
          <dd className="font-light italic">
            <InlineText source={meaning} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Words with a second form, such as a plural, between the word and its meaning. */
function Forms({ block, path }: Props) {
  const address = useAddress()
  return (
    <div data-sideways className="my-4 overflow-x-auto">
      <table className="book-words w-full max-w-2xl">
        {block.head && (
          <thead>
            <tr>
              {block.head.map((cell, index) => (
                <th key={index} className="book-label pr-3 pb-1 text-left">
                  <InlineText source={cell} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index} id={address(blockAnchor(path, index))}>
              {row.map((cell, column) => (
                <td
                  key={column}
                  {...languageProps[block.columns[column]]}
                  className={cn(
                    "w-1/3 py-0.5 pr-3 align-top",
                    block.columns[column] === "pular" ? "font-bold" : "font-light italic",
                  )}
                >
                  <InlineText source={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Pairs of words and meanings; a list set in two pairs of columns reads down one pair, then the other. */
const readingOrder = (
  /** The list. */
  block: BlockOf<"vocab">,
): { id: string; cells: Markup[] }[] => {
  const left = block.rows.map((row, index) => ({ id: `${index}`, cells: row.slice(0, 2) }))
  if (block.columns.length < 4) return left
  const right = block.rows.map((row, index) => ({ id: `${index}b`, cells: row.slice(2) }))
  return [...left, ...right.filter(({ cells }) => cells.some(Boolean))]
}

const languageProps: Record<Language, { lang?: string }> = { pular: { lang: "ff" }, english: {} }

type Props = {
  /** The list. */
  block: BlockOf<"vocab">
  /** Where it sits in the chapter. */
  path: string
}
