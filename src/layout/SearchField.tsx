import { IconSearch, IconX } from "@tabler/icons-react"
import type { RefObject } from "react"
import { cn } from "@/lib/utils"
import { routeStore } from "@/router/routeStore"
import { useRoute } from "@/router/useRoute"

/** The search box; typing in it goes to the results. */
export function SearchField(
  /** What to show. */
  { inputRef, className }: Props,
) {
  const { path, query } = useRoute()
  const searching = path === "/search"

  const search = (
    /** What to look for. */
    text: string,
  ) =>
    routeStore.go(text ? `/search?q=${encodeURIComponent(text)}` : "/search", {
      replace: searching,
    })

  return (
    <search
      className={cn(
        "relative ml-auto min-w-0 flex-1 md:max-w-md lg:ml-0 lg:max-w-none lg:flex-none",
        className,
      )}
    >
      <IconSearch className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2" />
      <input
        ref={inputRef}
        type="text"
        role="searchbox"
        enterKeyHint="search"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Search in Pular or English"
        aria-keyshortcuts="/"
        placeholder="Search"
        value={searching ? query : ""}
        onChange={event => search(event.target.value)}
        onKeyDown={event => event.key === "Enter" && event.currentTarget.blur()}
        className="border-line bg-background placeholder:text-muted-foreground h-10 w-full rounded-full border pr-10 pl-10 text-base text-ellipsis"
      />
      {searching && query ? (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => {
            search("")
            inputRef.current?.focus()
          }}
          className="text-muted-foreground hover:text-foreground absolute top-0 right-0 flex size-10 items-center justify-center rounded-full"
        >
          <IconX className="size-5" />
        </button>
      ) : (
        <kbd aria-hidden className="absolute top-1/2 right-3 hidden -translate-y-1/2 lg:flex">
          /
        </kbd>
      )}
    </search>
  )
}

type Props = {
  /** The input, so that a shortcut can focus it. */
  inputRef: RefObject<HTMLInputElement | null>
  /** Extra classes, such as when to hide it. */
  className?: string
}
