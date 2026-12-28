import { existsSync, readFileSync } from "node:fs"
import { exerciseSlots } from "../src/answers/exerciseSlots"
import type { AnswerSlot } from "../src/answers/types"
import type { Block, Chapter, Exercise, ExerciseKey } from "../src/content/types"

/** A chapter's answers, arranged for the key at the back of the PDFs. */
export function readAnswerKey(
  /** The chapter, as its content file has it. */
  chapter: Chapter,
  /** The file with its answers, which it may not have. */
  file: string,
): PrintedExercise[] {
  if (!existsSync(file)) return []
  const key: Record<string, ExerciseKey> = JSON.parse(readFileSync(file, "utf8"))
  return chapter.sections
    .flatMap(section => section.blocks)
    .filter((block): block is Exercise => block.type === "exercise")
    .flatMap((exercise, index) => {
      const answers = key[exercise.id]
      return answers ? [arrange(exercise, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[index], answers)] : []
    })
}

/** One exercise's answers, gathered under the numbers that the book prints beside its questions. */
const arrange = (
  /** The exercise. */
  exercise: Exercise,
  /** Its letter within the chapter. */
  letter: string,
  /** Its answers. */
  key: ExerciseKey,
): PrintedExercise => {
  const slots = exerciseSlots(exercise, "exercise", exercise.id, key)
  const entries: PrintedEntry[] = []
  let last = ""
  for (const slot of slots) {
    if (!slot.answer) continue
    const { place, label } = findQuestion(exercise.blocks, slot)
    const { accept, english } = slot.answer
    const answer = { text: accept[0], ...(english && { english }) }
    if (place === last) entries.at(-1)!.answers.push(answer)
    else entries.push({ ...(label && { label }), answers: [answer] })
    last = place
  }
  if (key.solution) entries.push({ answers: [{ text: key.solution }] })
  return {
    id: exercise.id,
    letter,
    title: exercise.title,
    examples: key.solution
      ? key.modes[0] === "example"
      : slots.every(slot => slot.mode === "example"),
    entries,
  }
}

/** Which question a place to write belongs to, and the number printed beside it if it has one. */
const findQuestion = (
  /** The exercise's blocks. */
  blocks: Block[],
  /** The place to write, whose address is `exercise-<block>/<row>/…`. */
  { at }: AnswerSlot,
) => {
  const [path, row] = at.split("/")
  const index = Number(path.split("-").at(-1))
  const block = blocks[index]
  const own = { place: `${path}/${row}`, label: "" }
  if (block.type === "items") return { ...own, label: String((block.start ?? 1) + Number(row)) }
  if (block.type === "matching") return { ...own, label: String(Number(row) + 1) }
  if (block.type === "grid" && block.columns.some(name => name !== "answer"))
    return { ...own, label: String(Number(row) + 1) }

  // lines under a question, such as a drill's, go by its number
  const before = blocks[index - 1]
  if (block.type === "grid" && before?.type === "items") {
    const label = String((before.start ?? 1) + before.items.length - 1)
    return { place: path, label }
  }
  return own
}

/** An exercise in the printed key. */
export type PrintedExercise = {
  /** The exercise's id, to link to it. */
  id: string
  /** Its letter within the chapter. */
  letter: string
  /** Its title. */
  title: string
  /** Whether its answers are only examples of what one could write. */
  examples: boolean
  /** The answers to each of its questions. */
  entries: PrintedEntry[]
}

/** The answers to one question. */
type PrintedEntry = {
  /** The number beside the question. */
  label?: string
  /** What goes in each of its gaps or lines. */
  answers: { text: string; english?: string }[]
}
