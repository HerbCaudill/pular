import { chapterOutline } from "@/content/chapterOutline"
import type { Chapter } from "@/content/types"
import { cn } from "@/lib/utils"
import { Link } from "@/router/Link"
import { InlineText } from "./InlineText"

/** Links to everything in a chapter, under the book's own groups. */
export function ChapterOutline(
  /** What to show. */
  { chapter, className, onFollow }: Props,
) {
  return (
    <div className={cn("space-y-3 font-condensed", className)}>
      {chapterOutline(chapter).map(({ head, items }, index) => (
        <div key={index} className="break-inside-avoid">
          {head && (
            <p className="weight-strong mb-1 font-sans text-xs">
              <InlineText source={head} />
            </p>
          )}
          <ul>
            {items.map(({ text, to }, index) => (
              <li key={index}>
                <Link
                  href={`/${chapter.id}#${to}`}
                  onClick={onFollow}
                  className="hover:text-link block rounded py-1 leading-tight hover:underline"
                >
                  <InlineText source={text} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

type Props = {
  /** The chapter. */
  chapter: Chapter
  /** Classes for the list. */
  className?: string
  /** Called when someone picks an entry. */
  onFollow?: () => void
}
