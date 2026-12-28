import type { BlockOf, GridCell } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"
import { Written } from "./Written"

/** An exercise laid out in columns, some of them for the reader to fill in. */
export function AnswerGrid(
  /** What to show. */
  { block }: Props,
) {
  const drill = block.columns.every(column => column === "answer")
  return (
    <div data-sideways className="my-4 overflow-x-auto">
      <table className={cn("w-full table-fixed", block.columns.length > 2 && "min-w-lg")}>
        {block.head && (
          <thead>
            <tr>
              {!drill && <th className="w-7" />}
              {block.head.map((cell, index) => (
                <th key={index} className="book-label pr-4 text-left">
                  <InlineText source={cell} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {block.rows.map((row, index) => {
            // is there a line to answer on under any question in this row?
            const ruled = row.some(
              (cell, column) => block.columns[column] !== "answer" && toLines(cell).length > 1,
            )
            return (
              <tr key={index}>
                {!drill && (
                  <td className="weight-strong w-7 align-baseline font-sans text-xs">
                    {index + 1}
                  </td>
                )}
                {row.map((cell, column) => (
                  // Printed text shares a baseline with the number; answer lines hang from the top.
                  <td
                    key={column}
                    className={cn(
                      "pr-4 pb-1",
                      block.columns[column] === "answer" ? "align-top" : "align-baseline",
                    )}
                  >
                    {toLines(cell).map((line, index) =>
                      // under a question, any further line is one to answer on
                      block.columns[column] === "answer" || index > 0 ? (
                        <Written key={index} source={line} />
                      ) : (
                        <span
                          key={index}
                          className={cn(
                            "block pt-1.5 leading-snug",
                            // a question with no line of its own is spread to stand level with one
                            ruled && (toLines(cell).length > 1 ? "min-h-9" : "leading-9"),
                          )}
                        >
                          <InlineText source={line} />
                        </span>
                      ),
                    )}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** A cell's lines. */
const toLines = (
  /** One string or several. */
  cell: GridCell,
) => (typeof cell === "string" ? [cell] : cell)

type Props = {
  /** The grid. */
  block: BlockOf<"grid">
}
