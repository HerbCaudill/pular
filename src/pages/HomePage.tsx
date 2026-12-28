import { IconDownload } from "@tabler/icons-react"
import cover from "../../content/cover.json"
import { CoverIncludes } from "@/book/CoverIncludes"
import { Drawing } from "@/book/Drawing"
import { InlineText } from "@/book/InlineText"
import { chapters } from "@/content/chapters"
import { partTitles } from "@/content/partTitles"
import { pdfs } from "@/content/pdfs"
import { Link } from "@/router/Link"

/** The cover and the table of contents. */
export function HomePage(
  /** No external configuration. */
  _props: Props,
) {
  return (
    <div className="max-w-60rem @container">
      <div className="book-page">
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
          {partTitles.map(([kind, title]) => (
            <section key={kind} className="mb-6">
              {title && <h2 className="book-ruled mb-2 font-sans text-base">{title}</h2>}
              <ul>
                {chapters
                  .filter(chapter => chapter.kind === kind)
                  .map(chapter => (
                    <li key={chapter.id}>
                      <Link
                        href={`/${chapter.id}`}
                        className="group hover:bg-muted -mx-3 flex items-baseline gap-3 rounded-md px-3 py-2"
                      >
                        {chapter.number && (
                          <span className="w-5 shrink-0 font-sans text-xl font-black">
                            {chapter.number}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="group-hover:text-link font-sans font-bold">
                            <InlineText source={chapter.topic} />
                          </span>
                          {chapter.title && (
                            <span className="block font-serif text-lg leading-snug">
                              <span lang="ff">
                                <InlineText source={chapter.title} />
                              </span>{" "}
                              <i className="text-muted-foreground">
                                <InlineText source={chapter.english ?? ""} />
                              </i>
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </nav>
        <section className="mb-8">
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
