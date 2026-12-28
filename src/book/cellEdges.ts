import type { Rule, RuledLines, TableCell, TableRules } from "@/content/types"

/**
 * The lines to the right of and below each cell, as the attributes `.book-table` draws them from.
 * A hairline has none.
 */
export function cellEdges(
  /** The whole table. */
  rows: TableCell[][],
  /** Which of its lines aren't hairlines. */
  rules: TableRules,
): CellEdges[][] {
  const { columns, rows: across } = rules === "none" ? {} : rules
  // how many rows down each column is taken, by cells that started above
  const filledTo: number[] = []
  return rows.map((row, index) => {
    let column = 0
    return row.map(({ kind, colspan = 1, rowspan = 1, ruledRight }) => {
      while (filledTo[column] > index) column++
      const end = column + colspan
      while (column < end) filledTo[column++] = index + rowspan
      const right = ruleAt(columns, end)
      return {
        // columns without a line between them still have separate headings
        "data-right": right === "none" && (/^head/.test(kind) || ruledRight) ? undefined : right,
        "data-bottom": ruleAt(across, index + rowspan),
      }
    })
  })
}

/** How one line is drawn, unless it's a hairline. */
const ruleAt = (
  /** The lines that go the same way. */
  lines: RuledLines = {},
  /** How many columns or rows come before it. */
  line: number,
) => (Object.keys(lines) as Rule[]).find(rule => lines[rule]!.includes(line))

/** The attributes that say how the lines beside a cell are drawn. */
export type CellEdges = {
  /** The line to its right. */
  "data-right"?: Rule
  /** The line below it. */
  "data-bottom"?: Rule
}
