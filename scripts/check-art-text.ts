/* Reports lettering in the drawings that runs off the edge or over other lettering, as the browser sets it. */

import { chromium } from "@playwright/test"
import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"

/** Lay out every drawing in Chromium and compare the boxes of its lines of text. */
async function main() {
  const root = resolve(import.meta.dirname, "..")
  const font = (file: string) =>
    `url(data:font/ttf;base64,${readFileSync(resolve(root, "fonts", file)).toString("base64")})`
  const faces = [
    ["Fira Sans Condensed", 400, "normal", "FiraSansCondensed-Regular.ttf"],
    ["Fira Sans Condensed", 600, "normal", "FiraSansCondensed-SemiBold.ttf"],
    ["Fira Sans Condensed", 400, "italic", "FiraSansCondensed-Italic.ttf"],
    ["Fira Sans", 400, "normal", "FiraSans-Regular.ttf"],
    ["Fira Sans", 700, "normal", "FiraSans-Bold.ttf"],
    ["Gentium Plus", 400, "normal", "GentiumPlus-Regular.ttf"],
    ["Caveat-Yamberen", 400, "normal", "CaveatYamberen-Regular.ttf"],
  ] as const
  const css = faces
    .map(
      ([family, weight, style, file]) =>
        `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};src:${font(file)}}`,
    )
    .join("")
  const browser = await chromium.launch()
  const page = await browser.newPage()
  let problems = 0
  for (const file of readdirSync(resolve(root, "art")).filter(name => name.endsWith(".svg"))) {
    const svg = readFileSync(resolve(root, "art", file), "utf8")
    if (!svg.includes("<text")) continue
    await page.setContent(
      `<style>${css} svg{width:1000px;display:block;overflow:visible}</style>${svg}`,
    )
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const found = await page.evaluate(() => {
      const frame = document.querySelector("svg")!.getBoundingClientRect()
      // the maps set some names on a curve, where a box says little about the lettering in it
      const straight = [...document.querySelectorAll("text")].filter(
        node => !node.closest("[transform*=rotate]") && !node.querySelector("textPath"),
      )
      const lines = straight.map(node => {
        const box = node.getBoundingClientRect()
        const trim = box.height * 0.22
        return {
          text: node.textContent!.trim(),
          left: box.left,
          right: box.right,
          top: box.top + trim,
          bottom: box.bottom - trim,
        }
      })
      const result: string[] = []
      lines.forEach((line, index) => {
        if (line.right > frame.right + 1)
          result.push(`off right by ${Math.round(line.right - frame.right)}: ${line.text}`)
        if (line.left < frame.left - 1)
          result.push(`off left by ${Math.round(frame.left - line.left)}: ${line.text}`)
        for (const other of lines.slice(index + 1)) {
          const across = Math.min(line.right, other.right) - Math.max(line.left, other.left)
          const down = Math.min(line.bottom, other.bottom) - Math.max(line.top, other.top)
          if (across > 1 && down > 1)
            result.push(
              `overlap ${Math.round(across)}×${Math.round(down)}: ${line.text} | ${other.text}`,
            )
        }
      })
      return result
    })
    if (found.length > 0) console.log(`${file}\n  ${found.join("\n  ")}`)
    problems += found.length
  }
  await browser.close()
  console.log(`${problems} problems`)
}

await main()
