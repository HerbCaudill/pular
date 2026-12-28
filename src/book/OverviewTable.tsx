import { findChapter } from "@/content/findChapter"
import { overview } from "@/content/overview"
import { targetTitles } from "@/content/targetTitles"
import type { Chapter, OverviewRow, Rule } from "@/content/types"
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
      className="book-table font-condensed block w-full text-base leading-snug @4xl:table @4xl:text-sm"
    >
      <thead className="hidden @4xl:table-header-group">
        <tr>
          <td data-right="heavy" data-bottom="double" />
          <td data-bottom="double" />
          <th data-bottom="double" className={HEADING}>
            Theme
          </th>
          <th colSpan={2} data-bottom="double" className={HEADING}>
            Title
          </th>
          {lists.map(({ name, title, right }) => (
            <th key={name} data-right={right} data-bottom="double" className={HEADING}>
              {title}
            </th>
          ))}
        </tr>
      </thead>
      {parts.map(part => (
        <tbody
          key={part.title}
          className="@max-4xl:border-foreground block @max-4xl:border-double @max-4xl:not-first-of-type:border-t-3 @4xl:table-row-group"
        >
          {part.rows.map((row, index) => (
            <Row
              key={row.chapter}
              row={row}
              part={index === 0 ? part : undefined}
              below={index === part.rows.length - 1 ? part.below : undefined}
            />
          ))}
        </tbody>
      ))}
    </table>
  )
}

/** One competence or text. */
function Row(
  /** What to show. */
  { row, part, below }: RowProps,
) {
  const { id, number, topic, title } = findChapter(row.chapter)!
  const filled = lists.filter(({ name }) => row[name].length > 0)
  return (
    <tr className="grid grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] @max-4xl:border-(--rule) @max-4xl:not-first:border-t @4xl:table-row">
      {part && (
        <th
          scope="rowgroup"
          rowSpan={part.rows.length}
          data-right="heavy"
          data-bottom={part.below}
          className={cn(
            BLOCK_CELL,
            "col-span-3 px-3 py-2 text-center font-serif text-lg font-normal tracking-[0.4em] uppercase @4xl:p-1 @max-4xl:border-b",
          )}
        >
          <span className="@4xl:mx-auto @4xl:block @4xl:rotate-180 @4xl:tracking-[1em] @4xl:[writing-mode:vertical-rl]">
            {part.title}
          </span>
        </th>
      )}
      <td
        data-bottom={below}
        className={cn(
          BLOCK_CELL,
          "row-span-2 pt-3 text-center text-lg @4xl:px-1.5 @4xl:py-2 @4xl:text-base",
        )}
      >
        <span className="book-disk">{number}</span>
      </td>
      <th
        scope="row"
        data-bottom={below}
        className={cn(
          BLOCK_CELL,
          "col-span-2 pt-2.5 pr-3 text-left font-sans text-sm weight-subheading uppercase @4xl:px-2 @4xl:py-2 @4xl:text-center @4xl:text-xs",
        )}
      >
        <Link href={`/${id}`} className={LINK}>
          <InlineText source={topic} />
        </Link>
      </th>
      <td
        lang="ff"
        data-right="dashed"
        data-bottom={below}
        className={cn(
          BLOCK_CELL,
          "pr-2 pb-2.5 font-serif text-lg leading-tight text-balance @4xl:p-2 @4xl:text-center @4xl:text-base @4xl:leading-tight",
        )}
      >
        <Link href={`/${id}`} className={LINK}>
          <InlineText source={title ?? ""} />
        </Link>
      </td>
      <td
        data-bottom={below}
        className={cn(
          BLOCK_CELL,
          "pr-3 pb-2.5 font-serif text-balance italic @4xl:p-2 @4xl:text-center",
        )}
      >
        <InlineText source={row.english} />
      </td>
      {lists.map(({ name, title, right }) => {
        const place = filled.findIndex(list => list.name === name)
        const second = place % 2 === 1
        return (
          <td
            key={name}
            data-right={right}
            data-bottom={below}
            className={cn(
              BLOCK_CELL,
              "px-3 py-2 align-top @4xl:table-cell @4xl:px-2 @max-4xl:border-t",
              // two lists to a line, and nothing for an empty one
              place < 0 && "hidden",
              !second && (place === filled.length - 1 ? "col-span-3" : "col-span-2"),
              second && "@max-4xl:border-l @max-4xl:[border-left-style:dashed]",
            )}
          >
            <p aria-hidden className="book-label mb-1 @4xl:hidden">
              {title}
            </p>
            <ul
              className={cn(
                "[&>li]:my-1.5 @4xl:[&>li]:my-0.5",
                name === "keyWords" ? "weight-strong @4xl:whitespace-nowrap" : "book-list",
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

/** The rows for one part of the book. */
function rowsOf(
  /** Which part. */
  kind: Chapter["kind"],
) {
  return overview.filter(({ chapter }) => findChapter(chapter)?.kind === kind)
}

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

/** The lists in each row, and the line to the right of each where it isn't a hairline. */
const lists: { name: ListName; title: string; right?: Rule }[] = [
  { name: "vocabulary", title: "Vocabulary", right: "dashed" },
  { name: "grammar", title: "Grammar", right: "dashed" },
  { name: "culture", title: "Cultural notes" },
  { name: "keyWords", title: "Key words" },
]

/** The parts of the book that the overview covers. */
const parts: Part[] = [
  // a double line parts the competences from the texts
  { title: "Competences", rows: rowsOf("competence"), below: "double" },
  { title: "Texts", rows: rowsOf("text") },
]

const HEADING = "book-label px-2 py-2.5 text-center"

/** Where a row is a block of its own, its cells swap the table's lines for a few of their own. */
const BLOCK_CELL = "@max-4xl:border-0 @max-4xl:border-(--rule)"

const LINK = "hover:text-link hover:underline"

type ListName = "vocabulary" | "grammar" | "culture" | "keyWords"

type Part = {
  /** What it is called. */
  title: string
  /** Its competences or texts. */
  rows: OverviewRow[]
  /** The line below it, if that isn't a hairline. */
  below?: Rule
}

type RowProps = {
  /** The competence or text. */
  row: OverviewRow
  /** The part of the book it begins, if it begins one. */
  part?: Part
  /** The line below it, if that isn't a hairline. */
  below?: Rule
}

type Props = {
  /** The id of the heading over it. */
  labelledBy: string
}
