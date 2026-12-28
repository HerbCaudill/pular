import { describe, expect, test } from "vitest"
import { cellEdges } from "../cellEdges"

describe("cellEdges", () => {
  test("leaves out a line between forms, but keeps it beside a cell that asks for it", () => {
    const [ending, stative] = cellEdges(
      [
        [
          { text: "-i", kind: "text" },
          { text: "-uɗaa", kind: "text" },
        ],
        [
          { text: "stative", kind: "thin", ruledRight: true },
          { text: "", kind: "text", shade: "hatch" },
        ],
      ],
      { columns: { none: [1] } },
    )
    expect(ending[0]["data-right"]).toBe("none")
    expect(stative[0]["data-right"]).toBeUndefined()
  })
})
