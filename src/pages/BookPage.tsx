import { startTransition, useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { chapters } from "@/content/chapters"
import { ChapterPage } from "./ChapterPage"
import { HomePage } from "./HomePage"

/**
 * The whole book, from the cover on, opened at one part. That part and the next show at once, and
 * the others join them one by one, so a long book doesn't hold up the first page.
 */
export function BookPage(
  /** What to show. */
  { path }: Props,
) {
  const book = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<ReadonlySet<Part>>(new Set())

  const index = parts.findIndex(part => part.path === path)
  const needed = parts.slice(index, index + 2)
  if (!needed.every(part => shown.has(part))) setShown(new Set([...shown, ...needed]))

  /** Add a part without holding up the reader's scrolling or typing. */
  const show = (
    /** The part. */
    part: Part,
  ) => startTransition(() => setShown(shown => new Set([...shown, part])))
  const missing = (
    /** Some parts. */
    among: Part[],
  ) => among.find(part => !shown.has(part))

  useWhenStill(book, 0, missing(parts.slice(index)), show)
  useWhenStill(book, STILL, missing(parts.slice(0, index).reverse()), show)

  return (
    <div ref={book}>
      {parts
        .filter(part => shown.has(part))
        .map(({ path, page }) => (
          <div key={path} data-address={path} className="border-line not-last:border-b">
            {page}
          </div>
        ))}
    </div>
  )
}

/** Do something with a part of the book soon, or once the page has stopped moving for a while. */
function useWhenStill(
  /** The book. */
  book: RefObject<HTMLElement | null>,
  /** How long it must have been still, in milliseconds; zero doesn't wait for it to stop. */
  still: number,
  /** The part, if there is one left. */
  part: Part | undefined,
  /** What to do with it. */
  act: (part: Part) => void,
) {
  useEffect(() => {
    if (!part) return
    const scroller = still ? book.current?.closest("main") : null
    let timer = setTimeout(act, still, part)
    const wait = () => {
      clearTimeout(timer)
      timer = setTimeout(act, still, part)
    }
    scroller?.addEventListener("scroll", wait)
    return () => {
      clearTimeout(timer)
      scroller?.removeEventListener("scroll", wait)
    }
    // `act` only sets state, so the first one will do
  }, [book, still, part])
}

/** Text added above moves the scroll position, which would stop an iPhone's page as it coasts. */
const STILL = 100

/** The cover and overview, then every chapter. */
const parts: Part[] = [
  { path: "/", page: <HomePage /> },
  ...chapters.map(chapter => ({
    path: `/${chapter.id}`,
    page: <ChapterPage chapter={chapter} />,
  })),
]

/** A part of the book with an address of its own. */
type Part = {
  /** Its address, such as `/food`. */
  path: string
  /** What it shows. The element is made only once, so React leaves it alone as other parts join it. */
  page: ReactNode
}

type Props = {
  /** The address of the part being read. */
  path: string
}
