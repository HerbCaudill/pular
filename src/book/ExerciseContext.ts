import { createContext } from "react"
import type { AnswerSlot } from "@/answers/types"

/** The places to write in the exercise being shown, by where they are, or nothing outside one. */
export const ExerciseContext = createContext<ReadonlyMap<string, AnswerSlot> | undefined>(undefined)
