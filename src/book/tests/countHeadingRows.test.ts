import { describe, expect, test } from "vitest"
import type { TableCell } from "@/content/types"
import { countHeadingRows } from "../countHeadingRows"

const head = (text: string): TableCell => ({ text, kind: "head" })
const form = (text: string): TableCell => ({ text, kind: "form" })

describe("countHeadingRows", () => {
  test("counts the rows of column headings at the top", () => {
    expect(
      countHeadingRows([
        [head(""), head("Subject")],
        [head("Active"), head("Stative")],
        [form("mi"), form("miɗo")],
        [head("Negative"), head("Positive")],
      ]),
    ).toBe(2)
  })

  test("takes in the rows that a heading reaches down into", () => {
    expect(
      countHeadingRows([
        [{ ...head("Form"), rowspan: 2 }, head("Active")],
        [form("-ugol")],
        [head("Infinitive"), form("yahugol")],
      ]),
    ).toBe(2)
  })

  test("finds none where there are no rows for the headings to head", () => {
    expect(countHeadingRows([[head("Men"), head("Women")]])).toBe(0)
  })
})
