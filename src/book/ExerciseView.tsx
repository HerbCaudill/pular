import { use, useMemo } from "react"
import { exerciseSlots } from "@/answers/exerciseSlots"
import { answerKeys } from "@/content/answerKeys"
import type { Exercise } from "@/content/types"
import { AnswerActions } from "./AnswerActions"
import { BlockList } from "./BlockList"
import { ChapterContext } from "./ChapterContext"
import { ExerciseContext } from "./ExerciseContext"
import { InlineText } from "./InlineText"
import { Instructions } from "./Instructions"
import { useAddress } from "./useAddress"

/** One exercise, with its letter, title and instructions. */
export function ExerciseView(
  /** What to show. */
  { exercise, path, letter }: Props,
) {
  const address = useAddress()
  const key = answerKeys.get(use(ChapterContext)?.id ?? "")?.[exercise.id]
  const id = address(exercise.id)
  const slots = useMemo(
    () => (key ? exerciseSlots(exercise, path, id, key) : []),
    [exercise, path, id, key],
  )
  const places = useMemo(() => new Map(slots.map(slot => [slot.at, slot])), [slots])
  return (
    <section data-exercise>
      <h3 id={id} className="book-ruled mt-10 mb-3 flex gap-3 text-[1.375rem]">
        <span>{letter}.</span>
        <span>
          <InlineText source={exercise.title} />
        </span>
      </h3>
      {exercise.instructions && <Instructions source={exercise.instructions} />}
      <ExerciseContext value={key && places}>
        <BlockList blocks={exercise.blocks} path={path} />
      </ExerciseContext>
      <AnswerActions slots={slots} solution={key?.solution} />
    </section>
  )
}

type Props = {
  /** The exercise. */
  exercise: Exercise
  /** Where it sits in the chapter. */
  path: string
  /** Its letter within the chapter. */
  letter: string
}
