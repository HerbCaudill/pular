import { IconDownload } from "@tabler/icons-react"
import { Cover } from "@/book/Cover"
import { OverviewTable } from "@/book/OverviewTable"
import { pdfs } from "@/content/pdfs"
import { repository } from "@/content/repository"
import { ExternalLink } from "@/router/ExternalLink"

/** The cover and the overview, which open the book, with a line between them as between chapters. */
export function HomePage(
  /** No external configuration. */
  _props: Props,
) {
  return (
    <>
      <div className="border-line @container border-b">
        <div className="book-page max-w-6xl pt-8 [&>*]:max-w-220">
          <h1 lang="ff" className="sr-only">
            Miɗo waawi Pular!
          </h1>
          <Cover />
        </div>
      </div>
      {/* the overview has as much room as the reference tables, and the rest the width of a chapter */}
      <div className="@container max-w-6xl">
        <div className="book-page [&>*]:max-w-220 [&>nav]:max-w-none">
          <nav aria-label="Contents">
            <h2 id="overview" className="mb-8 font-serif text-4xl leading-tight @2xl:text-5xl">
              Overview
            </h2>
            <OverviewTable labelledBy="overview" />
          </nav>
          <section className="mt-10 mb-8">
            <h2 className="book-ruled mb-4 font-sans text-base">Print the book</h2>
            <div className="flex flex-wrap gap-3">
              {pdfs.map(({ paper, href }) => (
                <ExternalLink
                  key={paper}
                  href={href}
                  className="border-line hover:bg-muted flex items-center gap-2 rounded-md border px-4 py-2"
                >
                  <IconDownload className="size-5" /> {paper} PDF
                </ExternalLink>
              ))}
            </div>
          </section>
          <p className="font-condensed text-muted-foreground text-sm">
            © 2000 Herb Caudill and Ousmane Besseko Diallo. The authors hereby grant permission to
            reproduce this book in whole or in part, as long as this notice is included in all
            subsequent copies. U.S. Peace Corps, Conakry, Guinea.
          </p>
          <p className="font-condensed text-muted-foreground mt-2 text-sm">
            The book’s text, drawings and code are{" "}
            <ExternalLink href={repository} className="underline">
              on GitHub
            </ExternalLink>
            .
          </p>
        </div>
      </div>
    </>
  )
}

type Props = Record<string, never>
