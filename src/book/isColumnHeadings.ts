import type { TableCell } from "@/content/types"
import { isHeading } from "./isHeading"

/** Does this row label the columns under it, rather than hold forms of its own? */
export const isColumnHeadings = (
  /** The whole table. */
  rows: TableCell[][],
  /** Which row. */
  index: number,
) =>
  rows[index].every(cell => isHeading(cell) || cell.text === "") ||
  // a first row may head its columns with words, unless it only starts a column of row labels
  (index === 0 && isHeading(rows[0][0]) && !rows.slice(1, 2).some(row => isHeading(row[0])))
