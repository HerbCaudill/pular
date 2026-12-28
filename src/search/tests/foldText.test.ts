import { describe, expect, it } from "vitest"
import { foldText } from "../foldText"

describe("foldText", () => {
  it("folds hooked letters, accents and capitals", () => {
    expect(foldText("Ɓeyngure Ɗuuɗi ƴiiƴam ŋari ñaamugol Labé")).toBe(
      "beyngure duudi yiiyam nari naamugol labe",
    )
  })

  it("drops apostrophes of every shape", () => {
    expect(foldText("yi’al go'o wi‘a")).toBe("yial goo wia")
  })

  it("turns other punctuation into spaces so words stay apart", () => {
    expect(foldText("yo–wata, (go)")).toBe("yo wata   go ")
  })
})
