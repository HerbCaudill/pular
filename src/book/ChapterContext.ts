import { createContext } from "react"
import type { Chapter } from "@/content/types"

/** The chapter that the text being shown belongs to, or nothing outside the book's pages. */
export const ChapterContext = createContext<Chapter | undefined>(undefined)
