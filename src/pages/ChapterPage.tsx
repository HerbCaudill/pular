import { memo } from "react"
import { BlockList } from "@/book/BlockList"
import { ChapterContext } from "@/book/ChapterContext"
import { ChapterOutline } from "@/book/ChapterOutline"
import { Icon } from "@/book/Icon"
import { InlineText } from "@/book/InlineText"
import { chapterLabel } from "@/content/chapterLabel"
import { sectionTitles } from "@/content/sectionTitles"
import type { Chapter } from "@/content/types"
import { cn } from "@/lib/utils"
import { markupText } from "@/markup/markupText"

/** A whole chapter. */
export const ChapterPage = memo(function ChapterPage(
  /** What to show. */
  { chapter }: Props,
) {
  const reference = chapter.kind === "reference"
  return (
    <ChapterContext value={chapter}>
      <div className={cn("@container", reference ? "max-w-6xl" : "max-w-60rem")}>
        <article
          aria-label={markupText(chapter.topic)}
          className={cn("book book-page", !reference && "book-with-margin")}
        >
          <header className="mb-8">
            {chapter.number && (
              <p className="weight-subheading flex items-baseline gap-2 font-sans text-sm">
                {chapterLabel(chapter).replace(/ \d+$/, "")}
                <span className="weight-number text-3xl">{chapter.number}</span>
                <span className="uppercase">
                  [ <InlineText source={chapter.topic} /> ]
                </span>
              </p>
            )}
            <h1
              lang={chapter.title ? "ff" : undefined}
              className="mt-1 text-4xl leading-tight @2xl:text-5xl"
            >
              <InlineText source={chapter.title ?? chapter.topic} />
            </h1>
            {chapter.english && (
              <p className="mt-2 text-xl italic">
                (<InlineText source={chapter.english} />)
              </p>
            )}
            <nav aria-label="In this chapter" className="bg-muted mt-6 rounded-lg lg:hidden">
              <details>
                <summary className="cursor-pointer px-4 py-3 text-xl">In this chapter</summary>
                <ChapterOutline
                  chapter={chapter}
                  className="px-4 pb-4 text-base sm:columns-2 sm:gap-x-8"
                />
              </details>
            </nav>
          </header>
          {chapter.sections.map(({ kind, blocks }, index) => (
            <section
              key={index}
              className={cn(
                "flow-root",
                chapter.kind === "text" && kind === "opening" && "book-text-opening",
              )}
            >
              {kind !== "opening" && (
                <h2
                  id={`${chapter.id}/${kind}`}
                  className="font-hand mt-16 mb-6 flex items-center gap-3 text-5xl leading-none"
                >
                  <Icon name={icons[kind]} className={kind === "exercises" ? "h-6" : "h-10"} />
                  {sectionTitles[kind]}
                </h2>
              )}
              <BlockList blocks={blocks} path={`${index}`} />
            </section>
          ))}
        </article>
      </div>
    </ChapterContext>
  )
})

const icons = { vocabulary: "speech", grammar: "book", exercises: "pencil" } as const

type Props = {
  /** The chapter. */
  chapter: Chapter
}
