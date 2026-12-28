import type { TableCell } from "@/content/types"
import { isColumnHeadings } from "./isColumnHeadings"

/**
 * How many rows at the top head the columns, counting any that one of their cells reaches down
 * into. The PDFs' `count-heading-rows` in pdf/blocks.typ is the same.
 */
export function countHeadingRows(
  /** The whole table. */
  rows: TableCell[][],
) {
  let count = 0
  while (count < rows.length && isColumnHeadings(rows, count)) count++
  for (let index = 0; index < count; index++) {
    count = Math.max(count, ...rows[index].map(cell => index + (cell.rowspan ?? 1)))
  }
  // a table of nothing but headings has no rows for them to head
  return count < rows.length ? count : 0
}
