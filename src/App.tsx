import { IconBrandGithub, IconFileTypePdf, IconKeyboard, IconMenu2 } from "@tabler/icons-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { findChapter } from "@/content/findChapter"
import { pdfs } from "@/content/pdfs"
import { repository } from "@/content/repository"
import { ChapterDrawer } from "@/layout/ChapterDrawer"
import { ChapterList } from "@/layout/ChapterList"
import { SearchField } from "@/layout/SearchField"
import { ShortcutsDialog } from "@/layout/ShortcutsDialog"
import { useShortcuts } from "@/layout/useShortcuts"
import { markupText } from "@/markup/markupText"
import { BookPage } from "@/pages/BookPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { SearchPage } from "@/pages/SearchPage"
import { Link } from "@/router/Link"
import { useRoute } from "@/router/useRoute"
import { useScrollToRoute } from "@/router/useScrollToRoute"

/** The book: a toolbar with the search, the chapter list, and whichever page is open. */
export function App(
  /** No external configuration. */
  _props: Props,
) {
  const { path, query } = useRoute()
  const [open, setOpen] = useState<"chapters" | "shortcuts">()
  const scroller = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const close = useCallback(() => setOpen(undefined), [])
  const showShortcuts = useCallback(() => setOpen("shortcuts"), [])
  useShortcuts(input, showShortcuts)
  useScrollToRoute(scroller)

  const chapter = findChapter(path.slice(1))
  const title = chapter ? markupText(chapter.topic) : path === "/search" ? "Search" : ""
  useEffect(() => {
    document.title = title ? `${title} – ${NAME}` : NAME
  }, [title])

  return (
    <div className="app-shell">
      <header className="app-header">
        <button
          type="button"
          aria-label="Chapters"
          onClick={() => setOpen("chapters")}
          className="hover:bg-muted -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md lg:hidden"
        >
          <IconMenu2 className="size-6" />
        </button>
        <Link href="/" aria-label={NAME} className="flex shrink-0 items-center gap-3 lg:w-61">
          <img src="/icon.svg" alt="" className="size-9 rounded-md" />
          <span lang="ff" className="hidden font-bold sm:inline">
            {NAME}
          </span>
        </Link>
        <SearchField inputRef={input} />
        <div className="hidden items-center gap-1 md:flex">
          {pdfs.map(({ paper, href }) => (
            <a
              key={paper}
              href={href}
              title={`Download the book as a PDF for ${paper} paper`}
              className="hover:bg-muted flex h-10 items-center gap-1.5 rounded-md px-3 text-sm"
            >
              <IconFileTypePdf className="size-5" /> {paper}
            </a>
          ))}
          <a
            href={repository}
            aria-label="Source on GitHub"
            title="Source on GitHub"
            className="hover:bg-muted flex size-10 items-center justify-center rounded-md"
          >
            <IconBrandGithub className="size-5" />
          </a>
          <button
            type="button"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            onClick={showShortcuts}
            className="hover:bg-muted hidden size-10 items-center justify-center rounded-md lg:flex"
          >
            <IconKeyboard className="size-5" />
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="border-border bg-sidebar hidden w-72 shrink-0 overflow-y-auto border-r lg:block">
          <ChapterList />
        </div>
        <main ref={scroller} className="app-content">
          {chapter || path === "/" ? (
            <BookPage path={path} />
          ) : path === "/search" ? (
            <SearchPage query={query} />
          ) : (
            <NotFoundPage />
          )}
        </main>
      </div>
      <ChapterDrawer open={open === "chapters"} onClose={close} />
      <ShortcutsDialog open={open === "shortcuts"} onClose={close} />
    </div>
  )
}

const NAME = "Miɗo waawi Pular!"

type Props = Record<string, never>
