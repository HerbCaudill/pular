import { cn } from "@/lib/utils"

/** A little drawing that marks a section or a kind of note. */
export function Icon(
  /** What to show. */
  { name, className }: Props,
) {
  return <img src={urls[`../../art/icon-${name}.svg`]} alt="" className={cn("h-7", className)} />
}

const urls = import.meta.glob<string>("../../art/icon-*.svg", {
  query: "?url",
  import: "default",
  eager: true,
})

type Props = {
  /** Which drawing. */
  name: "book" | "cow" | "hut" | "key" | "lightbulb" | "pencil" | "speech"
  /** Classes that set its size. */
  className?: string
}
