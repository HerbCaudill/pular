import { use, type ReactNode } from "react"
import { answerStore } from "@/answers/answerStore"
import { focusedSlot } from "@/answers/focusedSlot"
import { slotAt } from "@/answers/slotAt"
import type { BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { AnswerLine } from "./AnswerLine"
import { ExerciseContext } from "./ExerciseContext"
import { InlineText } from "./InlineText"

/** Two lists to match up, one numbered and one lettered. */
export function Matching(
  /** What to show. */
  { block, path }: Props,
) {
  const slots = use(ExerciseContext)
  const marks = block.rows.flatMap((_, row) => {
    const slot = slots?.get(slotAt(path, row, block.columns.indexOf("mark")))
    return slot ? [slot] : []
  })

  /** Put a letter by the prompt being matched, or by the first one that has none. */
  const choose = (
    /** The letter of an answer. */
    letter: string,
    /** The list, to find the next field in. */
    table: Element | null,
  ) => {
    const focused = focusedSlot.get()
    const slot =
      marks.find(({ id }) => id === focused?.slot.id) ??
      marks.find(({ id }) => !answerStore.get(id).text)
    if (!slot) return
    answerStore.set(slot.id, { text: letter, checked: true })
    const next = marks.findIndex(({ id }) => !answerStore.get(id).text)
    table?.querySelectorAll<HTMLElement>("[data-mark] [data-answer]")[next]?.focus()
  }

  return (
    <table className="my-4 w-full table-fixed leading-snug">
      <tbody>
        {block.rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, column) => {
              const kind = block.columns[column]
              const mark = { prompt: `${index + 1}`, match: letters[index] }[kind as string]
              return (
                <td
                  key={column}
                  data-mark={kind === "mark" || undefined}
                  className={cn("pr-3 pb-1 align-top", kind === "mark" && "w-18")}
                >
                  {kind === "mark" || kind === "answer" ? (
                    <AnswerLine
                      at={slotAt(path, index, column)}
                      source={cell}
                      matching={kind === "mark"}
                    />
                  ) : (
                    cell && (
                      <MatchCell
                        onChoose={
                          kind === "match" && marks.length
                            ? table => choose(letters[index], table)
                            : undefined
                        }
                      >
                        <span className="weight-strong shrink-0 font-sans text-xs">{mark}</span>
                        {/* the outer span keeps both lists on the same baseline, whatever their fonts */}
                        <span>
                          <span className={cn(kind === "match" && "book-beside-serif")}>
                            <InlineText source={cell} />
                          </span>
                        </span>
                      </MatchCell>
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

/** One entry of a list; those on the lettered side can be pressed to choose them. */
function MatchCell(
  /** What to show. */
  { onChoose, children }: MatchCellProps,
) {
  const className = "flex items-baseline gap-2 pt-2"
  if (!onChoose) return <span className={className}>{children}</span>
  return (
    <button
      type="button"
      // Tab goes through the prompts, where typing a letter does the same
      tabIndex={-1}
      onPointerDown={event => event.preventDefault()}
      onMouseDown={event => event.preventDefault()}
      onClick={({ currentTarget }) => onChoose(currentTarget.closest("table"))}
      className={cn(
        className,
        "hover:bg-hover pointer-coarse:bg-muted -mx-1 min-h-9 w-full rounded-md px-1 text-left",
      )}
    >
      {children}
    </button>
  )
}

const letters = "abcdefghijklmnopqrstuvwxyz"

type MatchCellProps = {
  /** Called with the lists when it is chosen, if it can be. */
  onChoose?: (table: Element | null) => void
  /** Its number or letter, and what it says. */
  children: ReactNode
}

type Props = {
  /** The lists. */
  block: BlockOf<"matching">
  /** Where they sit in the chapter. */
  path: string
}
