import { expect, test } from "@playwright/test"

/** Letters that should be drawn closer together than their own widths would put them. */
const pairs = [
  { pair: "LƁ", font: "800 100px 'Fira Sans'" },
  { pair: "LƁ", font: "700 100px 'Fira Sans Condensed'" },
  { pair: "ɗo", font: "100px 'Caveat-Yamberen'" },
  { pair: "ɗo", font: "100px 'Caveat-Yamberen'" },
]

for (const { pair, font } of pairs)
  test(`tucks ${pair} together in ${font}`, async ({ page }) => {
    await page.goto("/")
    const [together, apart] = await page.evaluate(
      async ([pair, font]) => {
        await document.fonts.load(font, pair)
        const context = document.createElement("canvas").getContext("2d")!
        context.font = font
        /** How wide some text is set. */
        const width = (text: string) => context.measureText(text).width
        return [width(pair), [...pair].map(width).reduce((sum, each) => sum + each)]
      },
      [pair, font],
    )
    expect(together).toBeLessThan(apart - 2)
  })
