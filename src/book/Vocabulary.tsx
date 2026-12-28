import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, Language, Markup } from "@/content/types"
import { cn } from "@/lib/utils"
import { markupText } from "@/markup/markupText"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** A list of words and their meanings. */
export function Vocabulary(
  /** What to show. */
  { block, path, together = [block] }: Props,
) {
  const address = useAddress()
  if (block.columns.length === 3) return <Forms block={block} path={path} />
  const inTwo = isInTwo(block)
  const words = together.flatMap(readingOrder).map(({ cells: [word] }) => markupText(word))
  return (
    // the grid can't be set in columns itself, but its rows break across the columns around it
    <div className={cn("my-4", inTwo && "columns-[17rem] gap-x-8")}>
      {/*
        The words' column is as wide as the longest of them, and the third column takes up what is left.
        One long phrase wraps rather than move every meaning away from its word. In a list set in two,
        where there is less room, the words and meanings give way to each other evenly instead.
        Lists under the same heading line up, because each makes room for the words of them all.
      */}
      <dl
        data-words={together.length > 1 ? words.join("\n") : undefined}
        className={cn(
          "book-words grid",
          "[--word-gap:1rem]",
          together.some(isInTwo) ? "@xl:[--word-gap:1.5rem]" : "@xl:[--word-gap:3rem]",
          together.length > 1 && "book-words-together",
          inTwo ? "grid-cols-[auto_auto_1fr]" : "grid-cols-[fit-content(45%)_auto_1fr]",
        )}
      >
        {readingOrder(block).map(({ id, cells: [word, meaning] }) => (
          <div
            key={id}
            id={address(blockAnchor(path, id))}
            className="col-span-full grid break-inside-avoid grid-cols-subgrid py-0.5"
          >
            <dt lang="ff" className="weight-strong pr-(--word-gap)">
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

/** Is this list long enough to be set in two columns where there is room? */
const isInTwo = (
  /** The list. */
  block: BlockOf<"vocab">,
) => block.rows.length > 7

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
  /** The lists it should line up with, itself included. */
  together?: BlockOf<"vocab">[]
}
