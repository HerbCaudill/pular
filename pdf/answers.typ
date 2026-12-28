// The answer key at the back of the book. `scripts/readAnswerKey.ts` arranges the answers.

#import "text.typ": *

/// Is this answer long enough to need lines of its own? Shorter ones run on, to save room.
#let is-long(entry) = entry.answers.map(answer => plain-text(answer.text) + plain-text(answer.at("english", default: ()))).join("").len() > 26

/// What to write for one question, after its number.
#let key-entry(entry) = {
  if "label" in entry { text(stretch: 100%, weight: weights.strong, size: .82em, entry.label + ".") + h(.35em) }
  entry
    .answers
    .map(answer => {
      inline(answer.text, voice: "condensed")
      if "english" in answer [ #text(weight: 300)[(#inline(answer.english, voice: "condensed"))]]
    })
    .join([ #sym.dot.c ])
}

/// An answer of several lines, such as a dialogue, with each line a paragraph of its own.
#let several-lines(entry) = plain-text(entry.answers.at(0).text).contains("\n")
#let key-lines(entry) = for line in plain-text(entry.answers.at(0).text).split("\n") {
  block(spacing: 3.6pt, par(hanging-indent: 9pt, line))
}

/// One exercise's answers, under its letter and title.
#let key-exercise(item, chapter) = {
  block(above: 9pt, below: 4pt, sticky: true, text(stretch: 100%, weight: weights.subheading, size: 7.8pt, link(
    label(chapter.id + "/" + item.id),
    {
      [#item.letter. #inline(item.title, voice: "sans")]
      if item.examples { text(weight: 400, style: "italic")[ – for example] }
    },
  )))
  if item.entries.any(is-long) {
    let previous = 0
    for entry in item.entries {
      // the second half of an exercise may start its numbers over
      let number = int(entry.at("label", default: "0"))
      if number > 0 and number <= previous { v(5pt) }
      previous = number
      if several-lines(entry) { key-lines(entry) } else { block(spacing: 3.6pt, par(hanging-indent: 9pt, key-entry(entry))) }
    }
  } else {
    // gaps without numbers, as in a drawing, are told apart by a dot
    let numbered = item.entries.all(entry => "label" in entry)
    let between = if numbered { h(.9em, weak: true) + sym.zws } else [ #sym.dot.c ]
    par(item.entries.map(entry => box(key-entry(entry))).join(between))
  }
}

/// The whole key, in three columns across the page, since it has no notes in the margin.
#let answer-key(book, size) = {
  let edge = 40pt
  let number = context text(font: sans, weight: weights.strong, size: 7.6pt, counter(page).display("1"))
  let title = text(font: sans, weight: weights.subheading, size: 7.6pt)[ANSWER KEY]
  pagebreak(weak: true, to: "odd")
  set page(
    margin: (x: edge, top: 42pt, bottom: 62pt),
    columns: 3,
    background: none,
    footer-descent: 22pt,
    footer: context if calc.odd(here().page()) { align(right, title + h(14pt) + number) } else { number + h(14pt) + title },
  )
  set columns(gutter: 16pt)
  place(top, scope: "parent", float: true, clearance: 16pt, {
    [#heading(level: 1)[Answer key]#label("answer-key")]
    block(above: 14pt, width: 78%)[These answers were written in 2026, long after the exercises, with the help of dictionaries, a grammar and the Pular New Testament. No native speaker has checked them. Many questions have other good answers too.]
  })
  set text(font: sans, stretch: 75%, size: 8.4pt)
  set par(leading: .42em, spacing: .5em)
  for chapter in book.chapters.filter(chapter => chapter.key.len() > 0) {
    block(above: 20pt, below: 8pt, sticky: true, width: 100%, inset: (bottom: 4pt), stroke: (bottom: dotted()), text(
      stretch: 100%,
      weight: weights.heading,
      size: 11pt,
      inline(chapter.topic, voice: "sans"),
    ))
    for item in chapter.key { key-exercise(item, chapter) }
  }
}
