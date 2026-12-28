import { expect, it } from "vitest"
import { chapters } from "../chapters"
import { overview } from "../overview"
import { targetTitles } from "../targetTitles"

it("covers every competence and text, in the book's order", () => {
  const numbered = chapters.filter(({ number }) => number).map(({ id }) => id)
  expect(overview.map(({ chapter }) => chapter)).toEqual(numbered)
})

it("points every entry at a heading", () => {
  const targets = overview.flatMap(({ chapter, vocabulary, grammar, culture, keyWords }) =>
    [...vocabulary, ...grammar, ...culture, ...keyWords.map(({ to }) => to)].map(
      to => `${chapter}/${to}`,
    ),
  )
  expect(targets.filter(target => !targetTitles.has(target))).toEqual([])
})
