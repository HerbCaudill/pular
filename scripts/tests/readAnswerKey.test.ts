import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, it } from "vitest"
import type { Chapter } from "../../src/content/types"
import { readAnswerKey } from "../readAnswerKey"

it("puts each answer under the number printed beside its question", () => {
  const file = join(mkdtempSync(join(tmpdir(), "key-")), "key.json")
  writeFileSync(
    file,
    JSON.stringify({
      drill: {
        modes: ["exact"],
        answers: [
          { accept: ["laawol", "ɗatal"], english: "road" },
          null,
          { accept: ["fello"] },
          { accept: ["pelle"] },
        ],
      },
    }),
  )
  const chapter = {
    sections: [
      {
        kind: "exercises",
        blocks: [
          { type: "exercise", id: "field-work", title: "Field work", blocks: [] },
          {
            type: "exercise",
            id: "drill",
            title: "Drill",
            blocks: [
              {
                type: "grid",
                columns: ["prompt", "answer", "answer"],
                rows: [
                  ["house", "suudu", "cuuɗi"],
                  ["road", "", ""],
                  ["hill", "", ""],
                ],
              },
            ],
          },
        ],
      },
    ],
  } as unknown as Chapter

  expect(readAnswerKey(chapter, file)).toEqual([
    {
      id: "drill",
      letter: "B",
      title: "Drill",
      examples: false,
      entries: [
        { label: "2", answers: [{ text: "laawol", english: "road" }] },
        { label: "3", answers: [{ text: "fello" }, { text: "pelle" }] },
      ],
    },
  ])
})
