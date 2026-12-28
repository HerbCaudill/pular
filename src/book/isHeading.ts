import type { TableCell } from "@/content/types"

/** Is this cell a label? */
export const isHeading = (
  /** The cell. */
  cell: TableCell,
) => /^(head|head2|vert)$/.test(cell.kind)
