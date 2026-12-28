// The printed edition of Miɗo waawi Pular! `scripts/build-pdf.ts` prepares the text and runs this.

#import "text.typ": *
#import "blocks.typ": *
#import "front.typ": *
#import "marginalia/lib.typ" as marginalia

#let paper = sys.inputs.at("paper", default: "letter")
#let sizes = (
  letter: (width: 612pt, height: 792pt, inner: 40pt, note: 98pt, gap: 22pt, edge: 26pt),
  a4: (width: 595.28pt, height: 841.89pt, inner: 38pt, note: 95pt, gap: 21pt, edge: 26pt),
)
#let size = sizes.at(paper)

#set document(
  title: "Miɗo waawi Pular! Learner’s guide to Pular (Fuuta Jallon)",
  author: ("Herb Caudill", "Ousmane Besseko Diallo"),
)
#set page(width: size.width, height: size.height)
#set text(font: serif, size: 10pt, fill: ink, lang: "en", region: "US", hyphenate: false, fallback: false)
#set par(leading: 0.62em, spacing: 0.95em, justify: false)
#set smartquote(enabled: false)
// Gentium's own superscripts are too small to read at this size
#set super(typographic: false, size: .66em, baseline: -.42em)
#set footnote(numbering: "1")
// the number stands upright, even beside an italic translation
#show footnote: set text(style: "normal")
#set footnote.entry(separator: line(length: 34%, stroke: .5pt + ink), gap: .5em)
#show footnote.entry: set text(font: sans, stretch: 75%, size: 7.8pt)
#show regex("[❶❷❸❹❺❻❼❽❾]"): it => circled(it.text)
#show regex("✖"): it => text(font: sans, weight: 700, size: 1.1em, "×")
#show regex("→"): it => text(font: sans, it)
// a line may end with a dash but not start with one
#show "—": it => sym.wj + it

#show: marginalia.setup.with(
  inner: (far: size.inner / 2, width: 0pt, sep: size.inner / 2),
  outer: (far: size.edge, width: size.note, sep: size.gap),
  top: 42pt,
  bottom: 62pt,
  book: true,
  // between one margin note and the next, clearly more than between the parts of one
  clearance: 28pt,
)

#show heading: set text(font: sans, stretch: 100%, weight: 800, fill: ink)
#show heading.where(level: 1): set text(font: serif, weight: 400, size: 32pt)
#show heading.where(level: 2): it => section-title(it.body)
#show heading.where(level: 3): it => ruled-title(it.body, size: 11.5pt, above: 23pt, below: 10pt)
#show heading.where(level: 4): it => block(above: 13pt, below: 7pt, sticky: true, it.body)
#show heading.where(level: 4): set text(font: serif, weight: 400, size: 12pt)

/// The page number and running title at the foot of the page.
#let running-foot(label, numbering: "1") = context {
  let number = text(font: sans, weight: 700, size: 7.6pt, counter(page).display(numbering))
  let odd = calc.odd(here().page())
  let reach = size.note + size.gap
  if odd {
    pad(right: -reach, grid(columns: (1fr, reach), align: (right, right), label, number))
  } else {
    pad(left: -reach, grid(columns: (reach, 1fr), align: (left, left), number, label))
  }
}

/// The dotted line between the text and the margin.
#let margin-rule = context {
  let x = size.edge + size.note + size.gap / 2
  place(
    top + left,
    dx: if calc.odd(here().page()) { size.width - x } else { x },
    line(angle: 90deg, length: size.height, stroke: (paint: luma(160), thickness: 1pt, dash: (0pt, 2.6pt), cap: "round")),
  )
}

#front-matter(book, size, running-foot, margin-rule)

#for chapter in book.chapters {
  let plain = chapter.kind == "introduction"
  let label = if "number" in chapter {
    running-label(chapter)
  } else {
    text(font: sans, weight: 800, size: 7.6pt, upper(inline(chapter.topic)))
  }
  pagebreak(weak: true, to: "odd")
  set page(
    footer: running-foot(label, numbering: if plain { "i" } else { "1" }),
    background: if chapter.kind != "reference" { margin-rule },
    footer-descent: 22pt,
  )
  if plain or chapter.at("number", default: 0) == 1 and chapter.kind == "competence" { counter(page).update(1) }
  counter(footnote).update(0)
  // the reference tables run the full width of the page
  let whole = chapter.kind == "reference"
  set page(
    margin: (inside: size.inner, outside: size.inner, top: 42pt, bottom: 62pt),
    footer: context {
      let number = text(font: sans, weight: 700, size: 7.6pt, counter(page).display("1"))
      if calc.odd(here().page()) { grid(columns: (1fr, auto), label, number) } else { grid(columns: (1fr, auto), number, label) }
    },
  ) if whole
  show par: it => if whole { block(width: 78%, it) } else { it }
  if plain {
    in-two-columns(chapter, size.gap + size.note)
    overview(book, size, running-foot)
  } else {
    chapter-opening(chapter)
    for section in chapter.sections { render-section(section, chapter) }
  }
}
