import { execFile } from "node:child_process"
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { promisify } from "node:util"

/* Make the app's copies of Fira Sans from the whole fonts the PDFs use. Ready-made web fonts put Ɓ, ɗ
   and ƴ in a different file from the plain letters, and a browser can't kern across two files. */

const root = resolve(import.meta.dirname, "..")
const outputFolder = resolve(root, "src/fonts")

/** Write one web font for each face, and the stylesheet that loads them. */
async function main() {
  await Promise.all(faces.map(({ file }) => subset(file)))
  writeFileSync(resolve(outputFolder, "fira-sans.css"), `${faces.map(toFontFace).join("\n\n")}\n`)
}

/** Cut a font down to the Latin alphabet and symbols, in one file. */
async function subset(
  /** The font's file name, without its extension. */
  file: string,
) {
  await promisify(execFile)("uvx", [
    "--from",
    "fonttools[woff]",
    "pyftsubset",
    resolve(root, `fonts/${file}.ttf`),
    `--unicodes=${LATIN_AND_SYMBOLS}`,
    "--layout-features=*",
    "--flavor=woff2",
    `--output-file=${resolve(outputFolder, `${file}.woff2`)}`,
  ])
}

/** The rule that loads one face. */
function toFontFace({ family, file, weight, style }: Face) {
  return `@font-face {
  font-family: "${family}";
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url("./${file}.woff2") format("woff2");
}`
}

const LATIN_AND_SYMBOLS = "U+20-36F,U+1E00-1EFF,U+2000-2BFF"

const faces: Face[] = [
  { family: "Fira Sans", file: "FiraSans-Regular", weight: 400, style: "normal" },
  { family: "Fira Sans", file: "FiraSans-Italic", weight: 400, style: "italic" },
  { family: "Fira Sans", file: "FiraSans-SemiBold", weight: 600, style: "normal" },
  { family: "Fira Sans", file: "FiraSans-Bold", weight: 700, style: "normal" },
  { family: "Fira Sans", file: "FiraSans-BoldItalic", weight: 700, style: "italic" },
  { family: "Fira Sans", file: "FiraSans-ExtraBold", weight: 800, style: "normal" },
  { family: "Fira Sans", file: "FiraSans-ExtraBoldItalic", weight: 800, style: "italic" },
  { family: "Fira Sans", file: "FiraSans-Black", weight: 900, style: "normal" },
  ...(
    [
      ["Light", 300, "normal"],
      ["LightItalic", 300, "italic"],
      ["Regular", 400, "normal"],
      ["Italic", 400, "italic"],
      ["Medium", 500, "normal"],
      ["MediumItalic", 500, "italic"],
      ["SemiBold", 600, "normal"],
      ["SemiBoldItalic", 600, "italic"],
      ["Bold", 700, "normal"],
      ["BoldItalic", 700, "italic"],
    ] as const
  ).map(([name, weight, style]) => ({
    family: "Fira Sans Condensed",
    file: `FiraSansCondensed-${name}`,
    weight,
    style,
  })),
]

type Face = {
  /** The name the styles use. */
  family: string
  /** The font's file name, without its extension. */
  file: string
  /** How bold it is. */
  weight: number
  /** Whether it slants. */
  style: "normal" | "italic"
}

await main()
