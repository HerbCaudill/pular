import type { BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { InlineText } from "./InlineText"
import { Written } from "./Written"

/** Two lists to match up, one numbered and one lettered. */
export function Matching(
  /** What to show. */
  { block }: Props,
) {
  return (
    <table className="my-4 w-full table-fixed leading-snug">
      <tbody>
        {block.rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, column) => {
              const kind = block.columns[column]
              const mark = { prompt: `${index + 1}`, match: letters[index] }[kind as string]
              return (
                <td key={column} className={cn("pr-3 pb-1 align-top", kind === "mark" && "w-14")}>
                  {kind === "mark" || kind === "answer" ? (
                    <Written source={cell} />
                  ) : (
                    cell && (
                      <span className="flex items-baseline gap-2 pt-2">
                        <span className="weight-strong shrink-0 font-sans text-xs">{mark}</span>
                        {/* the outer span keeps both lists on the same baseline, whatever their fonts */}
                        <span>
                          <span className={cn(kind === "match" && "book-beside-serif")}>
                            <InlineText source={cell} />
                          </span>
                        </span>
                      </span>
                    )
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const letters = "abcdefghijklmnopqrstuvwxyz"

type Props = {
  /** The lists. */
  block: BlockOf<"matching">
}
