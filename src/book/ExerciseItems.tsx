import { slotAt } from "@/answers/slotAt"
import type { BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { markupText } from "@/markup/markupText"
import { InlineText } from "./InlineText"
import { AnswerLine } from "./AnswerLine"

/** Numbered questions, each with its lines to write on, some filled in as examples. */
export function ExerciseItems(
  /** What to show. */
  { block, path }: Props,
) {
  // columns are only for bare lists, since lines to write on read better one under another
  const short = block.items.every(
    item => item.answers.length === 0 && markupText(item.prompt).length < 60,
  )
  return (
    <ol
      start={block.start}
      className={cn(
        "book-numbered my-4",
        short && block.items.length > 7 && "columns-[17rem] gap-x-8",
      )}
    >
      {block.items.map((item, index) => (
        <li key={index} className="mb-2 break-inside-avoid">
          <InlineText source={item.prompt} at={slotAt(path, index)} />
          {item.answers.map((answer, line) =>
            typeof answer === "string" ? (
              <AnswerLine key={line} at={slotAt(path, index, line)} source={answer} />
            ) : (
              <span key={line} className="flex items-baseline gap-2">
                <b className="font-sans text-sm">
                  <InlineText source={answer.label} />
                </b>
                <span className="flex-1">
                  <AnswerLine at={slotAt(path, index, line)} source={answer.text} />
                </span>
              </span>
            ),
          )}
        </li>
      ))}
    </ol>
  )
}

type Props = {
  /** The questions. */
  block: BlockOf<"items">
  /** Where they sit in the chapter. */
  path: string
}
