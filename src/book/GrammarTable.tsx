import { useRef } from "react"
import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, TableCell } from "@/content/types"
import { cn } from "@/lib/utils"
import { cellEdges, type CellEdges } from "./cellEdges"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"
import { useFitsWidth } from "./useFitsWidth"

/** A table of forms or endings. */
export function GrammarTable(
  /** What to show. */
  { block, path }: Props,
) {
  const address = useAddress()
  const ruled = block.rules !== "none"
  const edges = cellEdges(block.rows, block.rules)
  const hasSerif = block.rows.flat().some(isSerif)
  const wrapper = useRef<HTMLDivElement>(null)
  const fits = useFitsWidth(wrapper, block.stickyHead === true)
  // how many rows at the top stay in view
  const held = block.stickyHead
    ? block.rows.findIndex((_, index) => !isColumnHeadings(block.rows, index))
    : 0

  /** One row, which is part of the held headings or of the rows that scroll under them. */
  const renderRow = (
    /** Its cells. */
    row: TableCell[],
    /** Which row of the table it is. */
    index: number,
  ) => (
    <tr key={index} id={address(blockAnchor(path, index))}>
      {row.map((cell, column) => (
        <Cell
          key={column}
          cell={cell}
          edges={edges[index][column]}
          besideSerif={hasSerif && isSans(cell)}
          className={cn(
            isColumnHeadings(block.rows, index) ? "align-bottom" : "align-middle",
            ruled ? "py-1.5" : "py-0.5",
            // a heading's tight lines would end lower than those of the words that head other columns
            isHeading(cell) &&
              isColumnHeadings(block.rows, index) &&
              row.some(it => !isHeading(it) && it.text !== "") &&
              "pb-2",
            // a row with a brace of its own starts a new group
            !ruled && index > 0 && row.some(isBrace) && "pt-4",
            // the table's own top line scrolls away, so held headings bring theirs
            index < held && "bg-background",
            index === 0 && held > 0 && ruled && "border-t border-t-(--rule)",
          )}
        />
      ))}
    </tr>
  )

  return (
    <div
      ref={wrapper}
      data-sideways
      // headings can only stay in view if nothing between them and the page scrolls
      className={cn("my-6", block.stickyHead && fits ? "flow-root" : "overflow-x-auto")}
    >
      <table
        className={cn(
          "font-condensed text-base leading-snug",
          ruled && "book-table",
          // collapsed lines belong to the table and would be left behind, so each cell keeps its own
          held > 0 && "border-separate border-spacing-0",
          held > 0 && ruled && "border-t-0 border-r-0 border-b-0",
        )}
      >
        {block.title && (
          <caption className="book-table-caption">
            <InlineText source={block.title} />
          </caption>
        )}
        {held > 0 && (
          // a pixel up, so that the line above it gives way to the app header's
          <thead data-sticky-head className="sticky -top-px z-1">
            {block.rows.slice(0, held).map(renderRow)}
          </thead>
        )}
        <tbody>{block.rows.slice(held).map((row, index) => renderRow(row, held + index))}</tbody>
      </table>
    </div>
  )
}

/** One cell, set according to what it holds. */
function Cell(
  /** What to show. */
  { cell, edges, besideSerif, className }: CellProps,
) {
  const heading = isHeading(cell)
  const Tag = heading ? "th" : "td"
  return (
    <Tag
      colSpan={cell.colspan}
      rowSpan={cell.rowspan}
      {...edges}
      className={cn(
        "px-1.5 text-left",
        className,
        // in a heading, what isn't bold is light
        heading && "book-label [&_.font-normal]:font-light",
        /^(form|strong|word)$/.test(cell.kind) && "font-bold",
        /^(thin|english)$/.test(cell.kind) && "font-light italic",
        (isSerifKind(cell) || besideSerif) && "font-serif",
        cell.shade === true && "bg-muted",
        cell.shade === "dark" && "bg-shade-dark",
        cell.shade === "hatch" && "book-hatched",
        isBrace(cell) && "text-3xl",
        cell.text.split("<br/>").every(isShort) && "whitespace-nowrap",
      )}
    >
      {cell.kind === "vert" ? (
        <span className="mx-auto block rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">
          <InlineText source={cell.text} />
        </span>
      ) : besideSerif ? (
        // the cell itself stays in the serif, which keeps the whole row on one baseline
        <span className="book-beside-serif">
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

/** Is this cell set in the serif? */
const isSerifKind = (
  /** The cell. */
  cell: TableCell,
) => /^(text|example)$/.test(cell.kind)

/** Is this cell set in the sans? Headings have a size of their own, and handwriting is neither. */
const isSans = (
  /** The cell. */
  cell: TableCell,
) => !isSerifKind(cell) && !isHeading(cell) && !cell.text.includes("<hand>")

/** Does this cell hold serif words, which any sans beside them should match? */
const isSerif = (
  /** The cell. */
  cell: TableCell,
) => isSerifKind(cell) && cell.text !== "" && !isBrace(cell)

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
  /** The lines beside it. */
  edges: CellEdges
  /** Whether it holds sans words in a table that also has serif ones. */
  besideSerif: boolean
  /** How it sits in its row. */
  className: string
}

type Props = {
  /** The table. */
  block: BlockOf<"table">
  /** Where it sits in the chapter. */
  path: string
}
