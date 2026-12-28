import { IconBrandGithub, IconFileTypePdf } from "@tabler/icons-react"
import { pdfs } from "@/content/pdfs"
import { repository } from "@/content/repository"
import { cn } from "@/lib/utils"

/** The printed editions and the source, at the foot of the chapter list. */
export function BookLinks(
  /** What to show. */
  { className }: Props,
) {
  return (
    <div className={cn("border-border flex shrink-0 items-center gap-1 border-t p-2", className)}>
      {pdfs.map(({ paper, href }) => (
        <a
          key={paper}
          href={href}
          title={`Download the book as a PDF for ${paper} paper`}
          className={link}
        >
          <IconFileTypePdf className={icon} /> {paper}
        </a>
      ))}
      <a
        href={repository}
        aria-label="Source on GitHub"
        title="Source on GitHub"
        className={cn(link, "ml-auto")}
      >
        <IconBrandGithub className={icon} /> Source
      </a>
    </div>
  )
}

/** Small in the sidebar, and big enough to tap in the drawer. */
const link =
  "hover:bg-hover flex h-10 items-center gap-1.5 rounded-md px-3 text-sm lg:h-8 lg:gap-1 lg:text-xs"
const icon = "size-5 lg:size-4"

type Props = {
  /** Extra classes, such as when to show it. */
  className?: string
}
