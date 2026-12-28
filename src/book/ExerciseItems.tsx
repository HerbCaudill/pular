import type { Answer, BlockOf } from "@/content/types"
import { cn } from "@/lib/utils"
import { markupText } from "@/markup/markupText"
import { InlineText } from "./InlineText"
import { Written } from "./Written"

/** Numbered questions, with the example answers the book fills in. */
export function ExerciseItems(
  /** What to show. */
  { block }: Props,
) {
  const short = block.items.every(item => markupText(item.prompt).length < 60)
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
          <InlineText source={item.prompt} />
          {item.answers.filter(isFilled).map((answer, index) =>
            typeof answer === "string" ? (
              <Written key={index} source={answer} />
            ) : (
              <span key={index} className="flex items-baseline gap-2">
                <b className="font-sans text-sm">
                  <InlineText source={answer.label} />
                </b>
                <span className="flex-1">
                  <Written source={answer.text} />
                </span>
              </span>
            ),
          )}
        </li>
      ))}
    </ol>
  )
}

/** Does the book give this answer as an example? */
const isFilled = (
  /** An answer, usually left empty for the reader. */
  answer: Answer,
) => (typeof answer === "string" ? answer : answer.text) !== ""

type Props = {
  /** The questions. */
  block: BlockOf<"items">
}
