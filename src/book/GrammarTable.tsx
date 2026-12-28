import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, TableCell } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** A table of forms or endings. */
export function GrammarTable(
  /** What to show. */
  { block, path }: Props,
) {
  const address = useAddress()
  // forms joined by braces are a list, not a grid, so they take no lines
  const braced =
    !block.rows.some(row => row.some(isHeading)) && block.rows.some(row => row.some(isBrace))
  return (
    <div data-sideways className="my-6 overflow-x-auto">
      <table
        className={cn(
          "font-condensed text-base leading-snug",
          !braced && "border-foreground border-y-2",
        )}
      >
        {block.title && (
          <caption className="pb-2 text-left font-sans text-sm font-bold">
            <InlineText source={block.title} />
          </caption>
        )}
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index} id={address(blockAnchor(path, index))}>
              {row.map((cell, column) => (
                <Cell
                  key={column}
                  cell={cell}
                  className={cn(
                    isColumnHeadings(block.rows, index) ? "align-bottom" : "align-middle",
                    braced ? "py-0.5" : "border-border border py-1.5",
                    // a row with a brace of its own starts a new group
                    braced && index > 0 && row.some(isBrace) && "pt-4",
                  )}
                />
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
  { cell, className }: CellProps,
) {
  const heading = isHeading(cell)
  const Tag = heading ? "th" : "td"
  return (
    <Tag
      colSpan={cell.colspan}
      rowSpan={cell.rowspan}
      className={cn(
        "px-1.5 text-left",
        className,
        // in a heading set in capitals, what isn't bold is light
        heading && "text-sm font-bold [&_.book-caps_.font-normal]:font-light",
        /^(form|strong|word)$/.test(cell.kind) && "font-bold",
        /^(thin|english)$/.test(cell.kind) && "font-light italic",
        /^(text|example)$/.test(cell.kind) && "font-serif",
        cell.shade === true && "bg-muted",
        cell.shade === "hatch" && "book-hatched",
        isBrace(cell) && "text-3xl",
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

/** Does this row label the columns under it, rather than hold forms of its own? */
const isColumnHeadings = (
  /** The whole table. */
  rows: TableCell[][],
  /** Which row. */
  index: number,
) =>
  rows[index].every(cell => isHeading(cell) || cell.text === "") ||
  // a first row may head its columns with words, unless it only starts a column of row labels
  (index === 0 && isHeading(rows[0][0]) && !rows.slice(1, 2).some(row => isHeading(row[0])))

/** Is this cell a label? */
const isHeading = (
  /** The cell. */
  cell: TableCell,
) => /^(head|head2|vert)$/.test(cell.kind)

/** Is this cell a brace joining the forms beside it? */
const isBrace = (
  /** The cell. */
  cell: TableCell,
) => cell.text === "{" || cell.text === "}"

/** Is this a word or an ending, which shouldn't break at its hyphen? */
const isShort = (
  /** One line of a cell, whose tags may run on into the next. */
  line: string,
) => line.replace(/<[^>]*>/g, "").length < 12

type CellProps = {
  /** The cell. */
  cell: TableCell
  /** How it sits in its row. */
  className: string
}

type Props = {
  /** The table. */
  block: BlockOf<"table">
  /** Where it sits in the chapter. */
  path: string
}
