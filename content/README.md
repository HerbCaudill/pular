# Content

The text of the book: `cover.json` for the cover and one JSON file per chapter. The web app and both PDFs are built from these files, so a correction made here reaches all three.

`overview.json` is the table on the opening page, from pages vi–vii of the 2001 edition. It lists the headings in each chapter by address and takes their wording from the chapter. Only the web app reads it: the PDFs make their overview from the chapters' `contents`.

`src/content/types.ts` describes the shape of a chapter. Strings use a small inline markup that `src/markup/parseMarkup.ts` reads:

| Markup                                | Meaning                                                   |
| ------------------------------------- | --------------------------------------------------------- |
| `<term>`                              | A word being discussed, usually Pular                     |
| `<def>`                               | A word explained in the margin beside a text              |
| `<fr>`                                | French                                                    |
| `<en>`                                | A short English hint after a Pular word                   |
| `<b>`, `<i>`, `<u>`, `<sup>`, `<sub>` | As in HTML                                                |
| `<n>`, `<r>`                          | Not bold, not italic, where the surroundings are          |
| `<caps>`, `<hand>`                    | Capitals; handwriting                                     |
| `<blank w="12"/>`                     | A gap to fill in, `w` characters wide; may hold an answer |
| `<fn id="1"/>`                        | A mark for the chapter's nth footnote                     |
| `<page to="food/the-stative"/>`       | A page number in print, a link on the web                 |
| `<print>`, `<web>`                    | Wording for one edition only                              |

Write `&amp;`, `&lt;` and `&gt;` for those characters.

## Lines in tables

Lines in a table are hairlines unless its `rules` say otherwise. They follow the 2001 book, table by table. A line is numbered by how many columns or rows come before it, so `"rows": { "double": [1] }` draws a double line under the first row. A line can be `dashed`, `heavy`, `double` or `none`; where `none` parts two columns, their headings still have a hairline between them. A table with no lines at all has `"rules": "none"`. No line is drawn through a cell that covers several columns or rows. A cell with `"ruledRight": true` has a hairline to its right even where `none` would leave it out.

A cell's `shade` is `true` for the usual tint, `"hatch"` where there is no such form, and `"dark"` in tables that the 2001 book shades in three steps: dark, then the usual tint, then white.

The rows of column headings at the top of a table stay in view on the web while the rows under them scroll, and are repeated on each page of the PDFs that a long table runs on to. Tables in the margin are left alone.

A table fills the text column in the PDFs, or the margin if it is set there, unless its `width` gives a smaller share, such as `0.74`. A table that needs more than its share to hold its words takes more. The shares are those of the 2001 book, except for the spelling table in “Greetings”: it had 0.78, which would no longer leave the text beside it enough room to stay on one page. A table with `"wide": true` runs over the margin too, and one with no lines is only as wide as its words. The web ignores all of this.

A table with `"roomy": true` has more space inside its cells in the PDFs than the others do. The web ignores it.
