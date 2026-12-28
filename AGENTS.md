# Pular

## Development

Use pnpm. `pnpm dev` starts the app at its own HTTPS address, `https://<repo>.localhost`, through the shared `localhost-dev` proxy from dotfiles; `pnpm dev:url` prints it. `pnpm dev:app` runs the plain Vite server on port 5179 without the proxy. Before finishing a change, run `pnpm typecheck`, `pnpm test run` and `pnpm format`; `pnpm test:all` also runs the Playwright checks. Follow the shared `code-style`, `app-design` and `mobile-pwa` skills.

## The book

This is a learner's guide to Pular, published as a web app and as two PDFs (letter and A4).

- `content/chapters/*.json` is the master copy of the text; edit it directly. The app and both PDFs are built from it. `content/README.md` describes the markup, and `src/content/types.ts` the structure. `source/` holds the 2001 manuscript and the one-time tools that extracted it, for reference only.
- Don't change the wording without Herb's say-so. `docs/proofreading.md` records the Pular spellings and verb endings he settled on; follow it in any new or corrected text.
- Write headings, titles and labels in sentence case in the content, not title case or all capitals. The word after a colon is capitalized, as in “Nouns: A starter kit”. Some are shown in capitals, as in the 2001 book, but only the styles or a `<caps>` tag do that: every heading in a table, the English topic in a chapter’s heading and in the PDFs’ page footers, “Competence 4 [ PLACES & THINGS ]”, the line under the cover, tables’ names, and the margin notes’ names and black picture labels.
- `art/*.svg` are the drawings. Their lettering is live text in the book's fonts. A gap for the reader to fill in is a `<line class="blank">`, not underscores, so that it matches the answer lines elsewhere. After changing one, run `pnpm art:measure`, which updates `content/drawings.json`, and `pnpm art:check`, which finds lettering that overlaps or is cut off. It skips names set on a curve, which are a `<textPath>` with `letter-spacing`, so look at those yourself.
- The cover is `art/cover.svg`, which holds the title and the picture. Its title is outlines, not live text: “Pular!” is the handwriting font, slanted 10° less and with the letters evenly spaced, and “miɗo” and “waawi” are Gentium, as large as fits between the P and the l, with the same clearance on both sides of the l. The words under it come from `content/cover.json`. In `src/book/Cover.tsx` their sizes are fractions of the picture's width, measured from the 2001 cover, and `src/book/CoverIncludes.tsx` runs the items together, each with its `art/icon-*.svg`. The PDFs keep closer to the 2001 cover: the title and three lines of items fill one box, with drawings only between items, which `cover-lines` in `pdf/front.typ` lists line by line. The icons share one scale, so size them from `content/drawings.json`.
- The table on the opening page comes from `content/overview.json`, which follows the 2001 book's Overview even where that differs from the chapters' own titles and `contents`. The PDFs' overview is made from the chapters instead.
- A table’s `rules` say how its lines are drawn. `src/book/cellEdges.ts` and `pdf/rules.typ` both read them, so change the two together.
- The PDFs open two pages side by side with the cover alone on the right, so odd pages are right-hand pages. Typst can't say this, so `scripts/setPageLayout.ts` adds it to each PDF after typesetting. Chrome's viewer and Preview may ignore it; don't add a blank first page without asking Herb.
- The PDFs set the introduction in two justified columns, as in the 2001 book, with its map across the second column and the margin. Everything else is in one column. The map lands there because it comes after the first topic, when it no longer fits in the first column, so look at that page after changing the text before it. `balanced-ending` in `pdf/blocks.typ` makes the two columns on its last page about the same height.
- Typst settles the layout in at most five passes, and the book needs nearly all of them. If a build warns that it did not converge, look for something that is only known after the first pass, such as a `state` or a `query`, and that moves text. That is why `scripts/build-pdf.ts` puts each footnote's text in its mark.
- After changing content, art or `pdf/`, run `pnpm pdf:build` and commit `public/pdf`. It needs the `typst` command, or its path in `TYPST`.
- `fonts/caveat-yamberen` has the handwriting font, a version of Caveat with the Pular letters added. Change `build.py`, which also holds the spacing of the hooked letters, and run it as its first lines say; don't edit the font files.
- `fonts/` has the whole fonts, which the PDFs use. `pnpm fonts:build` makes the app's Fira Sans from them, as one file for each face in `src/fonts`. Don't replace these with Fontsource or Google Fonts, which put the hooked letters in a separate file, so that pairs like LƁ lose their kerning.
- The search index gives every row an anchor through `blockAnchor`, so a renderer in `src/book` must put `address(blockAnchor(…))` on the row as its id, with `address` from `useAddress`. That adds the chapter, as in `food/at-0-1`, because the whole book is on one page. `ChapterPage.test.tsx` checks that every one exists.
- Lines in tables follow the 2001 book table by table, through each table's `rules`; `content/README.md` explains them. Any other table gets the same lines from the `book-table` class in `src/book/book.css`, with `data-right` and `data-bottom` on the cells whose lines aren't hairlines.
- `BookPage` is the whole book on one page: the cover and overview (`HomePage`, at `/`), then every chapter. It shows the open part first and then adds the others around it. Each part has its path in `data-address`, which `useScrollToRoute` reads to find it and to keep the address in step with the scrolling. `holdPlace` keeps the reader's place while anything above it changes size, so don't set the scroll position of `main` elsewhere. It must never hold on to something that stays at the top of `main`, or each scroll goes twice as far; a table's column headings, which `GrammarTable` keeps in view, are marked `data-sticky-head` for that reason.

The site is https://pular.herbcaudill.com, which Vercel deploys from `main`.

## Task tracking

This repository uses beads (`bd`). Run `bd prime` for task-tracking context.
