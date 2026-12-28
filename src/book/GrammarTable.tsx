import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, TableCell } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"

/** A table of forms or endings. */
export function GrammarTable(
  /** What to show. */
  { block, path }: Props,
) {
  return (
    <div data-sideways className="my-6 overflow-x-auto">
      <table className="border-foreground font-condensed border-y-2 text-base leading-snug">
        {block.title && (
          <caption className="pb-2 text-left font-sans text-sm font-bold">
            <InlineText source={block.title} />
          </caption>
        )}
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index} id={blockAnchor(path, index)}>
              {row.map((cell, column) => (
                <Cell key={column} cell={cell} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One cell, set according to what it holds. */
function Cell(
  /** What to show. */
  { cell }: CellProps,
) {
  const heading = /^(head|head2|vert)$/.test(cell.kind)
  const Tag = heading ? "th" : "td"
  const brace = cell.text === "{" || cell.text === "}"
  return (
    <Tag
      colSpan={cell.colspan}
      rowSpan={cell.rowspan}
      className={cn(
        "border border-border px-1.5 py-1.5 text-left align-middle",
        // in a heading set in capitals, what isn't bold is light
        heading && "text-sm font-bold [&_.book-caps_.font-normal]:font-light",
        /^(form|strong|word)$/.test(cell.kind) && "font-bold",
        /^(thin|english)$/.test(cell.kind) && "font-light italic",
        /^(text|example)$/.test(cell.kind) && "font-serif",
        cell.shade === true && "bg-muted",
        cell.shade === "hatch" && "book-hatched",
        brace && "text-3xl",
        cell.text.split("<br/>").every(isShort) && "whitespace-nowrap",
      )}
    >
      {cell.kind === "vert" ? (
        <span className="book-label mx-auto block rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">
          <InlineText source={cell.text} />
        </span>
      ) : (
        <InlineText source={cell.text} />
      )}
    </Tag>
  )
}

/** Is this a word or an ending, which shouldn't break at its hyphen? */
const isShort = (
  /** One line of a cell, whose tags may run on into the next. */
  line: string,
) => line.replace(/<[^>]*>/g, "").length < 12

type CellProps = {
  /** The cell. */
  cell: TableCell
}

type Props = {
  /** The table. */
  block: BlockOf<"table">
  /** Where it sits in the chapter. */
  path: string
}
