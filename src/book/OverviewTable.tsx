import { findChapter } from "@/content/findChapter"
import { overview } from "@/content/overview"
import { partTitles } from "@/content/partTitles"
import { targetTitles } from "@/content/targetTitles"
import type { OverviewRow } from "@/content/types"
import { cn } from "@/lib/utils"
import { Link } from "@/router/Link"
import { InlineText } from "./InlineText"

/**
 * The whole book at a glance, a row for each competence and text. The printed book splits it across
 * two pages. Where there isn't room for every column, each row becomes a block of its own.
 */
export function OverviewTable(
  /** What to show. */
  { labelledBy }: Props,
) {
  return (
    <table
      aria-labelledby={labelledBy}
      className="font-condensed border-line block w-full border text-base leading-snug @4xl:table @4xl:text-sm"
    >
      <thead className="hidden @4xl:table-header-group">
        <tr>
          <td colSpan={2} />
          <th className={HEADING}>Theme</th>
          <th colSpan={2} className={cn(HEADING, "border-l")}>
            Title
          </th>
          {lists.map(({ name, title, rule }) => (
            <th key={name} className={cn(HEADING, rule)}>
              {title}
            </th>
          ))}
        </tr>
      </thead>
      {parts.map(({ title, rows }) => (
        <tbody
          key={title}
          className="border-foreground block border-t-3 border-double first-of-type:border-t-0 @4xl:table-row-group @4xl:first-of-type:border-t-3"
        >
          {rows.map((row, index) => (
            <Row key={row.chapter} row={row} part={index === 0 ? { title, rows } : undefined} />
          ))}
        </tbody>
      ))}
    </table>
  )
}

/** One competence or text. */
function Row(
  /** What to show. */
  { row, part }: RowProps,
) {
  const { id, number, topic, title } = findChapter(row.chapter)!
  const filled = lists.filter(({ name }) => row[name].length > 0)
  return (
    <tr className="border-line grid grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] border-t first:border-t-0 @4xl:table-row">
      {part && (
        <th
          scope="rowgroup"
          rowSpan={part.rows.length}
          className="border-line col-span-3 border-b px-3 py-2 text-center font-serif text-lg font-normal tracking-[0.4em] uppercase @4xl:border-b-0 @4xl:p-1"
        >
          <span className="@4xl:mx-auto @4xl:block @4xl:rotate-180 @4xl:tracking-[1em] @4xl:[writing-mode:vertical-rl]">
            {part.title}
          </span>
        </th>
      )}
      <td className="border-foreground row-span-2 pt-3 text-center text-lg @4xl:border-l-2 @4xl:px-1.5 @4xl:py-2 @4xl:text-base">
        <span className="book-disk">{number}</span>
      </td>
      <th
        scope="row"
        className="border-line col-span-2 pt-2.5 pr-3 text-left font-sans text-sm font-extrabold uppercase @4xl:border-l @4xl:px-2 @4xl:py-2 @4xl:text-center @4xl:text-xs"
      >
        <Link href={`/${id}`} className={LINK}>
          <InlineText source={topic} />
        </Link>
      </th>
      <td
        lang="ff"
        className="border-line pr-2 pb-2.5 font-serif text-lg leading-tight text-balance @4xl:border-l @4xl:p-2 @4xl:text-center @4xl:text-base @4xl:leading-tight"
      >
        <Link href={`/${id}`} className={LINK}>
          <InlineText source={title ?? ""} />
        </Link>
      </td>
      <td className="border-line pr-3 pb-2.5 font-serif text-balance italic @4xl:border-l @4xl:border-dashed @4xl:p-2 @4xl:text-center">
        <InlineText source={row.english} />
      </td>
      {lists.map(({ name, title, rule }) => {
        const place = filled.findIndex(list => list.name === name)
        const right = place % 2 === 1
        return (
          <td
            key={name}
            className={cn(
              "border-line border-t px-3 py-2 align-top @4xl:table-cell @4xl:border-t-0 @4xl:px-2",
              // two lists to a line, and nothing for an empty one
              place < 0 && "hidden",
              !right && (place === filled.length - 1 ? "col-span-3" : "col-span-2"),
              right && "border-l [border-left-style:dashed]",
              rule,
            )}
          >
            <p aria-hidden className="book-label mb-1 @4xl:hidden">
              {title}
            </p>
            <ul
              className={cn(
                "[&>li]:my-1.5 @4xl:[&>li]:my-0.5",
                name === "keyWords" ? "font-bold @4xl:whitespace-nowrap" : "book-list",
              )}
            >
              {entriesOf(row, name).map(({ text, to }) => (
                <li key={text} lang={name === "keyWords" ? "ff" : undefined}>
                  <Link href={`/${row.chapter}#${to}`} className={LINK}>
                    {keepInfixes(text)}
                  </Link>
                </li>
              ))}
            </ul>
          </td>
        )
      })}
    </tr>
  )
}

/** What one list says, and the headings it leads to. */
const entriesOf = (
  /** The competence or text. */
  row: OverviewRow,
  /** Which list. */
  name: ListName,
) =>
  name === "keyWords"
    ? row.keyWords
    : row[name].map(to => ({ to, text: targetTitles.get(`${row.chapter}/${to}`) ?? to }))

/** Keep an infix such as -it- on one line, where a browser would break it at its hyphens. */
const keepInfixes = (
  /** The entry it is in. */
  text: string,
) =>
  text.split(/(-\w+-)/).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ),
  )

/** The lists in each row, and the line before each where they stand side by side. */
const lists: { name: ListName; title: string; rule: string }[] = [
  { name: "vocabulary", title: "Vocabulary", rule: "@4xl:border-l @4xl:[border-left-style:solid]" },
  { name: "grammar", title: "Grammar", rule: "@4xl:border-l @4xl:[border-left-style:dashed]" },
  {
    name: "culture",
    title: "Cultural notes",
    rule: "@4xl:border-l @4xl:[border-left-style:dashed]",
  },
  { name: "keyWords", title: "Key words", rule: "@4xl:border-l @4xl:[border-left-style:solid]" },
]

/** The parts of the book that the overview covers. */
const parts = partTitles
  .map(([kind, title]) => ({
    title,
    rows: overview.filter(({ chapter }) => findChapter(chapter)?.kind === kind),
  }))
  .filter(({ rows }) => rows.length > 0)

const HEADING = "border-line book-label px-2 py-2.5 text-center"
const LINK = "hover:text-link hover:underline"

type ListName = "vocabulary" | "grammar" | "culture" | "keyWords"

type RowProps = {
  /** The competence or text. */
  row: OverviewRow
  /** The part of the book it begins, if it begins one. */
  part?: { title: string; rows: OverviewRow[] }
}

type Props = {
  /** The id of the heading over it. */
  labelledBy: string
}
