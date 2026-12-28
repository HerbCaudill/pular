/**
 * Say how a viewer should lay out a PDF's pages when it opens it, which Typst has no setting for.
 * The file is left as it is and a new version of its catalog is added at the end, which the PDF
 * standard calls an incremental update.
 */
export function setPageLayout(
  /** A PDF with a plain cross-reference table, as Typst writes it. */
  pdf: Buffer,
  /** How to show the pages. */
  layout: PageLayout,
): Buffer {
  // one character for each byte, so that positions in the text are positions in the file
  const text = pdf.toString("latin1")
  const previous = [...text.matchAll(/startxref\s+(\d+)\s+%%EOF/g)].at(-1)?.[1]
  const trailer = /trailer\s*<<([\s\S]*)>>\s*startxref/.exec(
    text.slice(text.lastIndexOf("trailer")),
  )?.[1]
  const root = /\/Root\s+(\d+)\s+(\d+)\s+R/.exec(trailer ?? "")
  if (!previous || !trailer || !root) throw new Error("No cross-reference table and trailer")

  const [, number, generation] = root
  const object = new RegExp(
    `(?<!\\d)${number}\\s+${generation}\\s+obj\\s*<<([\\s\\S]*?)endobj`,
    "g",
  )
  const catalog = [...text.matchAll(object)].at(-1)?.[1]
  if (!catalog) throw new Error("No catalog")
  if (catalog.includes("/PageLayout")) throw new Error("The catalog already has a page layout")

  const offset = pdf.length + 1
  const update = `\n${number} ${generation} obj\n<</PageLayout/${layout}${catalog}endobj\n`
  const table = [
    "xref",
    "0 1",
    "0000000000 65535 f\r",
    `${number} 1`,
    `${String(offset).padStart(10, "0")} ${generation.padStart(5, "0")} n\r`,
    "trailer",
    `<<${trailer}/Prev ${previous}>>`,
    "startxref",
    String(pdf.length + update.length),
    "%%EOF\n",
  ].join("\n")
  return Buffer.concat([pdf, Buffer.from(update + table, "latin1")])
}

/** The catalog's names for the two layouts that pair pages with the first one on the right. */
type PageLayout = "TwoColumnRight" | "TwoPageRight"
