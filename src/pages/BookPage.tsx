import { startTransition, useEffect, useRef, useState, type RefObject } from "react"
import { chapters } from "@/content/chapters"
import type { Chapter } from "@/content/types"
import { ChapterPage } from "./ChapterPage"

/**
 * The whole book, opened at one chapter. That chapter and the next show at once, and the others
 * join them one by one, so a long book doesn't hold up the first page.
 */
export function BookPage(
  /** What to show. */
  { chapter }: Props,
) {
  const book = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<ReadonlySet<Chapter>>(new Set())

  const index = chapters.indexOf(chapter)
  const needed = chapters.slice(index, index + 2)
  if (!needed.every(chapter => shown.has(chapter))) setShown(new Set([...shown, ...needed]))

  /** Add a chapter without holding up the reader's scrolling or typing. */
  const show = (
    /** The chapter. */
    chapter: Chapter,
  ) => startTransition(() => setShown(shown => new Set([...shown, chapter])))
  const missing = (
    /** Some chapters. */
    among: Chapter[],
  ) => among.find(chapter => !shown.has(chapter))

  useWhenStill(book, 0, missing(chapters.slice(index)), show)
  useWhenStill(book, STILL, missing(chapters.slice(0, index).reverse()), show)

  return (
    <div ref={book}>
      {chapters
        .filter(chapter => shown.has(chapter))
        .map(chapter => (
          <div key={chapter.id} className="border-line not-last:border-b">
            <ChapterPage chapter={chapter} />
          </div>
        ))}
    </div>
  )
}

/** Do something with a chapter soon, or once the page has stopped moving for a while. */
function useWhenStill(
  /** The book. */
  book: RefObject<HTMLElement | null>,
  /** How long it must have been still, in milliseconds; zero doesn't wait for it to stop. */
  still: number,
  /** The chapter, if there is one left. */
  chapter: Chapter | undefined,
  /** What to do with it. */
  act: (chapter: Chapter) => void,
) {
  useEffect(() => {
    if (!chapter) return
    const scroller = still ? book.current?.closest("main") : null
    let timer = setTimeout(act, still, chapter)
    const wait = () => {
      clearTimeout(timer)
      timer = setTimeout(act, still, chapter)
    }
    scroller?.addEventListener("scroll", wait)
    return () => {
      clearTimeout(timer)
      scroller?.removeEventListener("scroll", wait)
    }
    // `act` only sets state, so the first one will do
  }, [book, still, chapter])
}

/** Text added above moves the scroll position, which would stop an iPhone's page as it coasts. */
const STILL = 100

type Props = {
  /** The chapter being read. */
  chapter: Chapter
}
