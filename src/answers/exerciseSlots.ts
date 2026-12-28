import type { Exercise, ExerciseKey } from "@/content/types"
import { findSlots } from "./findSlots"
import type { AnswerSlot } from "./types"

/** The places to write in an exercise, each with its answer from the key. */
export function exerciseSlots(
  /** The exercise. */
  exercise: Exercise,
  /** Where it sits in the chapter. */
  path: string,
  /** What to save its answers under, such as `food/no-its-not`. */
  address: string,
  /** Its answers. */
  { modes, languages = ["pular"], paragraphs, answers = [] }: ExerciseKey,
): AnswerSlot[] {
  const hooked = modes.map((_, turn) =>
    answers.some(
      (answer, index) =>
        index % modes.length === turn && answer?.accept.some(text => /[ɓɗƴñ]/i.test(text)),
    ),
  )
  return findSlots(exercise.blocks, path, paragraphs).map((slot, index) => {
    const turn = index % modes.length
    const answer = answers[index] ?? null
    return {
      ...slot,
      id: `${address}/${index}`,
      number: index + 1,
      mode: answer?.mode ?? modes[turn],
      language: languages[index % languages.length],
      answer,
      hooked: hooked[turn],
    }
  })
}
