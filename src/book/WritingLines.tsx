import { use } from "react"
import { AnswerLine } from "./AnswerLine"
import { ExerciseContext } from "./ExerciseContext"
import { Written } from "./Written"

/** Empty lines to write on, one under another, which make one place to write in an exercise. */
export function WritingLines(
  /** What to show. */
  { at, count }: Props,
) {
  if (use(ExerciseContext)) return <AnswerLine at={at} />
  return Array.from({ length: count }, (_, index) => <Written key={index} source="" />)
}

type Props = {
  /** Where they are, as `slotAt` puts it. */
  at: string
  /** How many lines. */
  count: number
}
