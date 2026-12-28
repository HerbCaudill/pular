import { IconMenu2, IconSearch } from "@tabler/icons-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { findChapter } from "@/content/findChapter"
import { AnswerToolbar } from "@/book/AnswerToolbar"
import { BookLinks } from "@/layout/BookLinks"
import { ChapterDrawer } from "@/layout/ChapterDrawer"
import { ChapterList } from "@/layout/ChapterList"
import { SearchField } from "@/layout/SearchField"
import { ShortcutsDialog } from "@/layout/ShortcutsDialog"
import { useSearchBox } from "@/layout/useSearchBox"
import { useShortcuts } from "@/layout/useShortcuts"
import { markupText } from "@/markup/markupText"
import { BookPage } from "@/pages/BookPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { SearchPage } from "@/pages/SearchPage"
import { Link } from "@/router/Link"
import { useRoute } from "@/router/useRoute"
import { useScrollToRoute } from "@/router/useScrollToRoute"

/** The book: the search and chapter list, beside whichever page is open. */
export function App(
  /** No external configuration. */
  _props: Props,
) {
  const { path, query } = useRoute()
  const [open, setOpen] = useState<"chapters" | "shortcuts">()
  const scroller = useRef<HTMLElement>(null)
  const search = useSearchBox()
  const close = useCallback(() => setOpen(undefined), [])
  const showShortcuts = useCallback(() => setOpen("shortcuts"), [])
  useShortcuts(search, showShortcuts)
  useScrollToRoute(scroller)

  const chapter = findChapter(path.slice(1))
  const title = chapter ? markupText(chapter.topic) : path === "/search" ? "Search" : ""
  useEffect(() => {
    document.title = title ? `${title} – ${NAME}` : NAME
  }, [title])

  return (
    <div className="app-shell">
      {/* only the header on narrow screens, and the whole sidebar on wide ones */}
      <div className="app-side">
        <header className="app-header">
          <button
            type="button"
            aria-label="Chapters"
            onClick={() => setOpen("chapters")}
            className="hover:bg-muted -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md lg:hidden"
          >
            <IconMenu2 className="size-6" />
          </button>
          {/* a row of its own at the head of the sidebar, and part of the header bar otherwise */}
          <div className="contents lg:flex lg:items-center lg:justify-between">
            <Link href="/" aria-label={NAME} className="flex shrink-0 items-center gap-3">
              <img src="/icon.svg" alt="" className="size-9 rounded-md" />
              <span lang="ff" className="weight-strong hidden sm:inline">
                {NAME}
              </span>
            </Link>
            <button
              ref={search.icon}
              type="button"
              aria-label="Search"
              aria-expanded={search.open}
              aria-keyshortcuts="/"
              title="Search (/)"
              onClick={search.open ? search.dismiss : search.show}
              className="hover:bg-hover -my-0.5 hidden size-10 shrink-0 items-center justify-center rounded-md lg:flex"
            >
              <IconSearch className="size-5" />
            </button>
          </div>
          <SearchField inputRef={search.input} className={search.open ? undefined : "lg:hidden"} />
        </header>
        <div className="hidden min-h-0 flex-1 overflow-y-auto lg:block">
          <ChapterList />
        </div>
        <BookLinks className="hidden lg:flex" />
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
      <AnswerToolbar />
      <ChapterDrawer open={open === "chapters"} onClose={close} />
      <ShortcutsDialog open={open === "shortcuts"} onClose={close} />
    </div>
  )
}

const NAME = "Miɗo waawi Pular!"

type Props = Record<string, never>
