import { expect, test, type Locator } from "@playwright/test"

test("writes a translation in the same hand as its answer, in smaller capitals", async ({
  page,
}) => {
  await page.goto("/family")
  const answer = await lettering(page.getByText("Himo e jam."))
  const translation = await lettering(page.getByText("(she is well)"))
  expect(translation.family).toBe(answer.family)
  expect(translation.size).toBeLessThan(answer.size)
})

/** The face and size an element's text is set in. */
const lettering = (
  /** The smallest element holding the text. */
  text: Locator,
) =>
  text.evaluate(element => {
    const style = getComputedStyle(element)
    return { family: style.fontFamily, size: parseFloat(style.fontSize) }
  })
