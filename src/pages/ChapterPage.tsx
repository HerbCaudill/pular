import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"
import { memo } from "react"
import { BlockList } from "@/book/BlockList"
import { ChapterContext } from "@/book/ChapterContext"
import { ChapterOutline } from "@/book/ChapterOutline"
import { Footnotes } from "@/book/Footnotes"
import { Icon } from "@/book/Icon"
import { InlineText } from "@/book/InlineText"
import { chapterLabel } from "@/content/chapterLabel"
import { chapters } from "@/content/chapters"
import { sectionTitles } from "@/content/sectionTitles"
import type { Chapter } from "@/content/types"
import { cn } from "@/lib/utils"
import { Link } from "@/router/Link"

/** A whole chapter on one page. */
export const ChapterPage = memo(function ChapterPage(
  /** What to show. */
  { chapter }: Props,
) {
  const index = chapters.indexOf(chapter)
  const reference = chapter.kind === "reference"
  return (
    <ChapterContext value={chapter}>
      <div className={cn("@container", reference ? "max-w-6xl" : "max-w-60rem")}>
        <article className={cn("book book-page", !reference && "book-with-margin")}>
          <header className="mb-8">
            {chapter.number && (
              <p className="flex items-baseline gap-2 font-sans text-sm font-extrabold">
                {chapterLabel(chapter).replace(/ \d+$/, "")}
                <span className="text-3xl font-black">{chapter.number}</span>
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
            <section key={index} className="flow-root">
              {kind !== "opening" && (
                <h2
                  id={kind}
                  className="font-hand mt-16 mb-6 flex items-center gap-3 text-5xl leading-none"
                >
                  <Icon name={icons[kind]} className={kind === "exercises" ? "h-6" : "h-10"} />
                  {sectionTitles[kind]}
                </h2>
              )}
              <BlockList blocks={blocks} path={`${index}`} />
            </section>
          ))}
          {chapter.footnotes && <Footnotes notes={chapter.footnotes} />}
          <nav
            aria-label="Chapters before and after"
            className="border-line mt-14 flex justify-between gap-6 border-t pt-5 font-sans text-base"
          >
            <Neighbor chapter={chapters[index - 1]} direction="previous" />
            <Neighbor chapter={chapters[index + 1]} direction="next" />
          </nav>
        </article>
      </div>
    </ChapterContext>
  )
})

/** A link to the chapter before or after this one. */
function Neighbor(
  /** What to show. */
  { chapter, direction }: NeighborProps,
) {
  if (!chapter) return <span />
  const next = direction === "next"
  return (
    <Link
      href={`/${chapter.id}`}
      title={next ? "Next chapter (→)" : "Previous chapter (←)"}
      className={cn("flex items-center gap-2 py-2 hover:text-link", next && "text-right")}
    >
      {!next && <IconArrowLeft className="size-5 shrink-0" />}
      <InlineText source={chapter.topic} />
      {next && <IconArrowRight className="size-5 shrink-0" />}
    </Link>
  )
}

const icons = { vocabulary: "speech", grammar: "book", exercises: "pencil" } as const

type NeighborProps = {
  /** The other chapter, if there is one. */
  chapter?: Chapter
  /** Which way it is. */
  direction: "previous" | "next"
}

type Props = {
  /** The chapter. */
  chapter: Chapter
}
