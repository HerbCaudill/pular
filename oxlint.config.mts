import { createRecommendedOxlintConfig } from "@herbcaudill/eslint-plugin"
import { defineConfig } from "oxlint"

export default defineConfig({
  ignorePatterns: ["source/**"],
  extends: [
    createRecommendedOxlintConfig({
      testStoryFileExceptions: { frameworkFilePatterns: ["e2e/**"] },
    }),
  ],
})
