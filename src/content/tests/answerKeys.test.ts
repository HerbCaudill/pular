import { describe, expect, it } from "vitest"
import { findSlots } from "@/answers/findSlots"
import { answerKeys } from "../answerKeys"
import { chapters } from "../chapters"
import type { Exercise } from "../types"

const exercises = chapters.flatMap(chapter =>
  chapter.sections.flatMap(({ blocks }) =>
    blocks
      .filter((block): block is Exercise => block.type === "exercise")
      .map(exercise => ({ chapter: chapter.id, exercise })),
  ),
)

describe("the answer key", () => {
  it.each(exercises)(
    "has one answer for each place to write in $chapter/$exercise.id",
    ({ chapter, exercise }) => {
      const key = answerKeys.get(chapter)?.[exercise.id]
      const slots = findSlots(exercise.blocks, "0", key?.paragraphs)
      expect(key?.answers ?? []).toHaveLength(slots.length)
    },
  )

  it("only answers exercises that exist", () => {
    const ids = exercises.map(({ chapter, exercise }) => `${chapter}/${exercise.id}`)
    const answered = [...answerKeys].flatMap(([chapter, key]) =>
      Object.keys(key).map(id => `${chapter}/${id}`),
    )
    expect(answered.filter(id => !ids.includes(id))).toEqual([])
  })
})
