import { IconDownload } from "@tabler/icons-react"
import cover from "../../content/cover.json"
import { CoverIncludes } from "@/book/CoverIncludes"
import { Drawing } from "@/book/Drawing"
import { InlineText } from "@/book/InlineText"
import { OverviewTable } from "@/book/OverviewTable"
import { pdfs } from "@/content/pdfs"

/** The cover and the overview, which open the book. */
export function HomePage(
  /** No external configuration. */
  _props: Props,
) {
  return (
    // the overview has as much room as the reference tables, and the rest the width of a chapter
    <div className="@container max-w-6xl">
      <div className="book-page [&>*]:max-w-220 [&>nav]:max-w-none">
        <h1 lang="ff" className="sr-only">
          Miɗo waawi Pular!
        </h1>
        <div aria-hidden>
          <Drawing name="cover" />
        </div>
        <p className="mt-6 text-center text-lg font-bold tracking-wide text-balance uppercase">
          <InlineText source={cover.subtitle} />
        </p>
        <CoverIncludes className="book mt-3 text-center text-[0.9375rem] leading-[2.3] text-balance" />
        <nav aria-label="Contents" className="mt-14">
          <h2 id="overview" className="mb-4 font-serif text-4xl">
            Overview
          </h2>
          <OverviewTable labelledBy="overview" />
        </nav>
        <section className="mt-10 mb-8">
          <h2 className="book-ruled mb-4 font-sans text-base">Print the book</h2>
          <div className="flex flex-wrap gap-3">
            {pdfs.map(({ paper, href }) => (
              <a
                key={paper}
                href={href}
                className="border-line hover:bg-muted flex items-center gap-2 rounded-md border px-4 py-2"
              >
                <IconDownload className="size-5" /> {paper} PDF
              </a>
            ))}
          </div>
        </section>
        <p className="font-condensed text-muted-foreground text-sm">
          © 2001 Herb Caudill and Ousmane Besseko Diallo. The authors hereby grant permission to
          reproduce this book in whole or in part, as long as this notice is included in all
          subsequent copies. U.S. Peace Corps, Conakry, Guinea.
        </p>
      </div>
    </div>
  )
}

type Props = Record<string, never>
