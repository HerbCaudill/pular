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
  const inTwo = block.rows.length > 7
  return (
    // the grid can't be set in columns itself, but its rows break across the columns around it
    <div className={cn("my-4", inTwo && "columns-[17rem] gap-x-8")}>
      {/*
        The words' column is as wide as the longest of them, and the third column takes up what is left.
        One long phrase wraps rather than move every meaning away from its word. In a list set in two,
        where there is less room, the words and meanings give way to each other evenly instead.
      */}
      <dl
        className={cn(
          "book-words grid",
          inTwo ? "grid-cols-[auto_auto_1fr]" : "grid-cols-[fit-content(45%)_auto_1fr]",
        )}
      >
        {readingOrder(block).map(({ id, cells: [word, meaning] }) => (
          <div
            key={id}
            id={address(blockAnchor(path, id))}
            className="col-span-full grid break-inside-avoid grid-cols-subgrid py-0.5"
          >
            <dt lang="ff" className={cn("weight-strong pr-4", inTwo ? "@xl:pr-6" : "@xl:pr-12")}>
              <InlineText source={word} />
            </dt>
            <dd className="font-light italic">
              <InlineText source={meaning} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Words with a second form, such as a plural, between the word and its meaning. */
function Forms({ block, path }: Props) {
  const address = useAddress()
  return (
    <div data-sideways className="my-4 overflow-x-auto">
      <table className="book-words">
        {block.head && (
          <thead>
            <tr>
              {block.head.map((cell, index) => (
                <th key={index} className="book-label pr-4 pb-1 text-left @xl:pr-10">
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
                    "py-0.5 pr-4 align-top @xl:pr-10",
                    block.columns[column] === "pular" ? "weight-strong" : "font-light italic",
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
