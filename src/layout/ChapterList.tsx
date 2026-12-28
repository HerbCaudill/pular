import { useEffect, useRef } from "react"
import { ChapterOutline } from "@/book/ChapterOutline"
import { InlineText } from "@/book/InlineText"
import { chapters } from "@/content/chapters"
import { partTitles } from "@/content/partTitles"
import { cn } from "@/lib/utils"
import { Link } from "@/router/Link"
import { useRoute } from "@/router/useRoute"

/** Every chapter, with the one being read opened up to its headings and its section marked. */
export function ChapterList(
  /** What to show. */
  { onFollow }: Props,
) {
  const { path, section } = useRoute()
  const list = useRef<HTMLElement>(null)

  // reading on can lead to a chapter that is out of sight here
  useEffect(() => {
    const link = list.current?.querySelector("[aria-current=page]")
    link?.closest("li")?.scrollIntoView({ block: "nearest" })
    link?.scrollIntoView({ block: "nearest" })
  }, [path])
  // nor its section; this moves the list only as far as it takes to show it
  useEffect(() => {
    list.current?.querySelector("[aria-current=location]")?.scrollIntoView({ block: "nearest" })
  }, [path, section])

  return (
    <nav ref={list} aria-label="Chapters" className="px-3 py-4 text-base">
      {partTitles.map(([kind, title]) => (
        <section key={kind} className={cn("mb-3", !title && "not-first:mt-6")}>
          {title && (
            <h2 className="text-muted-foreground weight-strong px-3 pt-2 pb-1 text-xs">{title}</h2>
          )}
          <ul>
            {chapters
              .filter(chapter => chapter.kind === kind)
              .map(chapter => {
                const current = path === `/${chapter.id}`
                return (
                  <li key={chapter.id}>
                    <Link
                      href={`/${chapter.id}`}
                      onClick={onFollow}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex gap-2 rounded-md px-3 py-2 hover:bg-hover lg:py-1.5",
                        current && "bg-selected weight-strong",
                      )}
                    >
                      {chapter.number && (
                        <span className="weight-strong w-3">{chapter.number}</span>
                      )}
                      <span>
                        <InlineText source={chapter.topic} />
                      </span>
                    </Link>
                    {current && (
                      <ChapterOutline
                        chapter={chapter}
                        current={section}
                        onFollow={onFollow}
                        className="border-line mt-2 mb-4 ml-5 border-l-2 border-dotted pl-4 text-base lg:text-sm"
                      />
                    )}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </nav>
  )
}

type Props = {
  /** Called when someone picks a chapter or heading. */
  onFollow?: () => void
}
