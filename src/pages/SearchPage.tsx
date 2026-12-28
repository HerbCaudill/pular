import { useMemo } from "react"
import { findChapter } from "@/content/findChapter"
import { cn } from "@/lib/utils"
import { markupText } from "@/markup/markupText"
import { Link } from "@/router/Link"
import { Highlighted } from "@/search/Highlighted"
import { searchEntries } from "@/search/searchEntries"
import { searchIndex } from "@/search/searchIndex"
import { snippet } from "@/search/snippet"
import type { SearchEntry } from "@/search/types"

/** Everything in the book that matches what someone typed, words first. */
export function SearchPage(
  /** What to show. */
  { query }: Props,
) {
  const found = useMemo(() => searchEntries(searchIndex(), query), [query])
  const blank = query.trim() === ""
  return (
    <div className="max-w-3xl px-5 py-6 md:px-10">
      <h1 className="sr-only">Search</h1>
      <p role="status" className="text-muted-foreground text-sm">
        {blank
          ? "Look up a word or phrase in Pular or English. Plain b, d, y and n also find ɓ, ɗ, ƴ, ŋ and ñ."
          : found.length === 0
            ? `Nothing matches “${query.trim()}”. Try fewer letters, or another spelling.`
            : `${found.length.toLocaleString("en-US")} ${found.length === 1 ? "result" : "results"}`}
      </p>
      {groups.map(({ title, kinds }) => {
        const entries = found.filter(entry => kinds.includes(entry.kind))
        if (entries.length === 0) return null
        return (
          <section key={title} className="mt-7">
            <h2 className="book-ruled mb-2 flex justify-between font-sans text-base">
              {title}
              <span className="text-muted-foreground font-normal">{entries.length}</span>
            </h2>
            <ul>
              {entries.map(entry => (
                <li key={`${entry.chapterId}#${entry.anchor}`}>
                  <Result entry={entry} query={query} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** One result, which leads to its place in the book. */
function Result(
  /** What to show. */
  { entry, query }: ResultProps,
) {
  const chapter = findChapter(entry.chapterId)!
  const topic = markupText(chapter.topic)
  const pair = entry.kind === "word" || entry.kind === "phrase" || entry.kind === "example"
  return (
    <Link
      data-result
      href={`/${entry.chapterId}#${entry.anchor}`}
      className="hover:bg-muted focus-visible:bg-muted -mx-3 block rounded-md px-3 py-2"
    >
      <span
        className={cn(
          "text-lg leading-snug",
          pair ? "font-condensed sm:grid sm:grid-cols-2 sm:gap-5" : "font-serif",
        )}
      >
        {entry.pular && (
          <span lang="ff" className={cn("block", pair && "weight-strong")}>
            <Highlighted text={snippet(entry.pular, query)} query={query} />
          </span>
        )}
        {entry.english && (
          <span
            className={cn(
              "block",
              pair && "font-light italic",
              entry.kind === "topic" && "font-sans weight-strong",
            )}
          >
            <Highlighted text={snippet(entry.english, query)} query={query} />
          </span>
        )}
      </span>
      <span className="font-condensed text-muted-foreground mt-0.5 block text-sm">
        {entry.kind === "topic" || entry.heading === topic ? topic : `${topic} › ${entry.heading}`}
      </span>
    </Link>
  )
}

const groups: { title: string; kinds: SearchEntry["kind"][] }[] = [
  { title: "Words", kinds: ["word"] },
  { title: "Phrases", kinds: ["phrase"] },
  { title: "Examples", kinds: ["example"] },
  { title: "Grammar and notes", kinds: ["topic", "passage"] },
]

type ResultProps = {
  /** The entry. */
  entry: SearchEntry
  /** What someone typed. */
  query: string
}

type Props = {
  /** What someone typed. */
  query: string
}
