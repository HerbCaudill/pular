import { use } from "react"
import type { Markup } from "@/content/types"
import { AnswerBlank } from "./AnswerBlank"
import { AnswerField } from "./AnswerField"
import { ExerciseContext } from "./ExerciseContext"
import { Written } from "./Written"

/** A line of an exercise: an example in handwriting, or somewhere for the reader to write. */
export function AnswerLine(
  /** What to show. */
  { at, source = "", matching }: Props,
) {
  const slots = use(ExerciseContext)
  if (source || !slots) return <Written source={source} />
  const slot = slots.get(at)
  // the other lines of a paragraph are part of its first
  if (!slot) return null
  return matching ? <AnswerBlank slot={slot} matching /> : <AnswerField slot={slot} />
}

type Props = {
  /** Where it is, as `slotAt` puts it. */
  at: string
  /** What is written there already, if anything. */
  source?: Markup
  /** Whether it takes the letter of a matching list. */
  matching?: boolean
}
