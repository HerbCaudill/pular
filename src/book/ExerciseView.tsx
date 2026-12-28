import type { Exercise } from "@/content/types"
import { BlockList } from "./BlockList"
import { InlineText } from "./InlineText"
import { Instructions } from "./Instructions"
import { useAddress } from "./useAddress"

/** One exercise, with its letter, title and instructions. */
export function ExerciseView(
  /** What to show. */
  { exercise, path, letter }: Props,
) {
  const address = useAddress()
  return (
    <section>
      <h3 id={address(exercise.id)} className="book-ruled mt-10 mb-3 flex gap-3 text-[1.375rem]">
        <span>{letter}.</span>
        <span>
          <InlineText source={exercise.title} />
        </span>
      </h3>
      {exercise.instructions && <Instructions source={exercise.instructions} />}
      <BlockList blocks={exercise.blocks} path={path} />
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
