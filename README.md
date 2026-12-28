# Miɗo waawi Pular!

A learner's guide to Pular, the language of the Fulɓe of the Fuuta Jallon, in Guinea. Herb Caudill and Ousmane Besseko Diallo wrote it for Peace Corps volunteers and published it in 2001. This 2026 edition uses Unicode fonts, and the web version and the PDFs are generated from the same structured content.

- **[Read it online](https://pular.herbcaudill.com)**, and search it in Pular or English
- **Print it:** [letter PDF](https://pular.herbcaudill.com/pdf/mido-waawi-pular-letter.pdf) or [A4 PDF](https://pular.herbcaudill.com/pdf/mido-waawi-pular-a4.pdf)

![Cartoon of a young woman greeting an old man in Pular: “On jaraama.” “Tanaa alaa?” “Jam tun.”](docs/greetings.png)

The book has nine chapters built around cartoon dialogues and four built around texts by native speakers. It features funny pictures, dialogues, vocabulary, phrasebooks, grammar, exercises, cultural notes, reference tables, historical background, and lots of unsolicited advice.

## About Pular

**Pular** is spoken in the area that once comprised the theocratic kingdom of the Fuuta Jallon (most of which is in modern-day Guinea). Other dialects in the area are **Fulakunda**, spoken in Casamance (southern Senegal) and parts of Guinea-Bissau and Gambia; and **Pulaar**, the language of the Toorooɓe (Toucouleur) in northern and southeastern Senegal and southern Mauritania (as well as in Dinguiraye in Guinea). Other forms of Pular are spoken in Niger, Mali, Nigeria, Burkina Faso, and Cameroon. Linguists sometimes refer to Pular and its first cousins by the generic name of **Fulfulde**.

It is a useful language in West Africa, not only because it has relatives in so many different countries, but also because the Fulɓe-Fuuta are everywhere. As a result of large emigration movements since the middle of the 20th century, every West African capital has a colony of Fulɓe traders, merchants, etc. Today there are around 5 million speakers of the Fuuta Jallon dialect, out of around 37 million Pular speakers total.

## What's here

- [`content`](content) is the text of the book, with [notes on its format](content/README.md)
- [`art`](art) has the drawings
- [`src`](src) is the website, and [`pdf`](pdf) the layout of the printed book. Both are built from the same text and drawings
- [`fonts`](fonts) has the fonts, including a version of Caveat with the Pular letters added
- [`docs/proofreading.md`](docs/proofreading.md) explains how the Pular spellings and verb endings were settled, and from which sources

To run the site, use `pnpm install` and then `pnpm dev:app`. To build the PDFs, install [Typst](https://typst.app) and run `pnpm pdf:build`.

## Copyright

© 2001 Herb Caudill and Ousmane Besseko Diallo. The authors hereby grant permission to reproduce this book in whole or in part, as long as this notice is included in all subsequent copies. U.S. Peace Corps, Conakry, Guinea.

The fonts are under the [SIL Open Font License](fonts/licenses).
