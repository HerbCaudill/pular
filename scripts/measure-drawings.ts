/* Records the size of every drawing in content/drawings.json, keeping the shares set by hand there. */

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import type { DrawingSize } from "../src/content/types"

const root = resolve(import.meta.dirname, "..")
const file = resolve(root, "content/drawings.json")
const before: Record<string, DrawingSize> = existsSync(file)
  ? JSON.parse(readFileSync(file, "utf8"))
  : {}

const sizes = Object.fromEntries(
  readdirSync(resolve(root, "art"))
    .filter(name => name.endsWith(".svg"))
    .sort()
    .map(name => {
      const svg = readFileSync(resolve(root, "art", name), "utf8")
      const [, width, height] = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(svg) ?? []
      if (!width) throw new Error(`${name} has no viewBox`)
      const key = name.replace(".svg", "")
      const share = before[key]?.share
      return [key, { width: Number(width), height: Number(height), ...(share && { share }) }]
    }),
)
writeFileSync(file, `${JSON.stringify(sizes, null, 2)}\n`)
