import { useEffect, useRef, useState } from "react"
import drawings from "../../content/drawings.json"
import { cn } from "@/lib/utils"

/** One of the book's drawings, set into the page so that its lettering uses the page's fonts. */
export function Drawing(
  /** What to show. */
  { name, className }: Props,
) {
  const [drawing, setDrawing] = useState(() => ({ name, svg: loaded.get(name) }))

  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let wanted = true
    const load = () => loadDrawing(name).then(svg => wanted && setDrawing({ name, svg }))
    // the whole book is on one page, so wait until the reader is within two screens of it
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        observer.disconnect()
        void load()
      },
      { root: box.current!.closest("main"), rootMargin: "200%" },
    )
    observer.observe(box.current!)
    return () => {
      wanted = false
      observer.disconnect()
    }
  }, [name])

  const { width, height } = drawings[name as keyof typeof drawings]
  return (
    <div
      ref={box}
      data-drawing={name}
      className={cn("font-sans font-normal [&>svg]:block [&>svg]:size-full", className)}
      style={{ aspectRatio: `${width} / ${height}` }}
      dangerouslySetInnerHTML={{ __html: (drawing.name === name && drawing.svg) || "" }}
    />
  )
}

/** Fetch a drawing once. */
const loadDrawing = async (
  /** Its file name without the extension. */
  name: string,
) => {
  const svg = loaded.get(name) ?? (await sources[`../../art/${name}.svg`]())
  loaded.set(name, svg)
  return svg
}

const sources = import.meta.glob<string>(["../../art/*.svg", "!../../art/icon-*.svg"], {
  query: "?raw",
  import: "default",
})

const loaded = new Map<string, string>()

type Props = {
  /** The drawing's file name in art/, without the extension. */
  name: string
  /** Classes for the box around it. */
  className?: string
}
