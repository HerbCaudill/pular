// @vitest-environment node
import { describe, expect, test } from "vitest"
import { setPageLayout } from "../setPageLayout"

describe("setPageLayout", () => {
  test("gives the catalog a reader finds the layout, and keeps what was in it", () => {
    const pdf = setPageLayout(minimalPdf(), "TwoColumnRight")

    const catalog = readObject(pdf, 1)
    expect(catalog).toContain("/PageLayout/TwoColumnRight")
    expect(catalog).toContain("/Type/Catalog/Pages 2 0 R/Lang(en-US)")
    // the other objects are still found through the earlier table
    expect(readObject(pdf, 2)).toContain("/Type/Pages")
  })

  test("leaves the original bytes alone", () => {
    const original = minimalPdf()

    const pdf = setPageLayout(original, "TwoColumnRight")

    expect(pdf.subarray(0, original.length)).toEqual(original)
  })
})

/** A PDF with no pages, laid out as Typst lays out its cross-references. */
function minimalPdf() {
  const objects = ["<</Type/Catalog/Pages 2 0 R/Lang(en-US)>>", "<</Type/Pages/Kids[]/Count 0>>"]
  let text = "%PDF-1.7\n%\x80\x80\x80\x80\n"
  const offsets = objects.map((object, index) => {
    const offset = text.length
    text += `${index + 1} 0 obj\n${object}\nendobj\n`
    return offset
  })
  const table = text.length
  const entries = offsets.map(offset => `${String(offset).padStart(10, "0")} 00000 n\r\n`)
  text += `xref\n0 3\n0000000000 65535 f\r\n${entries.join("")}`
  text += `trailer\n<</Size 3/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`
  return Buffer.from(text, "latin1")
}

/** Look an object up as a viewer does: from the last cross-reference table back to the first. */
function readObject(
  /** The whole file. */
  pdf: Buffer,
  /** The object's number. */
  number: number,
) {
  const text = pdf.toString("latin1")
  let table: number | undefined = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(text)![1])
  while (table !== undefined) {
    const section = text.slice(table, text.indexOf("startxref", table))
    const [entries, trailer] = section.replace(/^xref\s+/, "").split("trailer")
    const lines = entries.trim().split(/\r?\n/)
    let next = 0
    for (let index = 0; index < lines.length; index = next) {
      const [first, count] = lines[index].split(" ").map(Number)
      next = index + 1 + count
      if (number < first || number >= first + count) continue
      const offset = Number(lines[index + 1 + number - first].slice(0, 10))
      return text.slice(offset, text.indexOf("endobj", offset))
    }
    const previous = /\/Prev\s+(\d+)/.exec(trailer)
    table = previous ? Number(previous[1]) : undefined
  }
  throw new Error(`No object ${number}`)
}
