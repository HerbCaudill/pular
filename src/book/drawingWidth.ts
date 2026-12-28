import drawings from "../../content/drawings.json"
import type { DrawingSize } from "@/content/types"

/** How wide to show a drawing: cartoons fill the column and small drawings keep their own size. */
export function drawingWidth(
  /** The drawing's file name in art/, without the extension. */
  name: string,
) {
  const { width, share }: DrawingSize = drawings[name as keyof typeof drawings]
  if (share) return `${share * 100}%`
  if (width > CARTOON) return "100%"
  return `${Math.max(width * 0.012, 12)}rem`
}

/** Drawings wider than this, in their own units, are strips that fill the page. */
const CARTOON = 2000
