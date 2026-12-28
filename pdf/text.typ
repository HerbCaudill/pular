// Typefaces, colors, and the inline markup.
//
// Each weight has one job, the same as in the web edition; see src/book/book.css.

#let sans = "Fira Sans"
#let serif = "Gentium Plus"
#let hand = "Caveat-Yamberen"
#let ink = luma(8%)
#let dotted(thickness: 1.1pt, paint: ink) = (paint: paint, thickness: thickness, dash: (0pt, thickness * 1.75), cap: "round")

/// Fira Sans Condensed, which Typst files under Fira Sans at 75% width.
#let condensed(..args, body) = text(font: sans, stretch: 75%, ..args, body)

/// A white number on a black disk.
#let circled(character) = {
  let digit = str.to-unicode(character) - str.to-unicode("❶") + 1
  // the box is as tall as a capital, so that the disk doesn't push its line away from the one above
  box(height: .64em, width: .94em, place(center + horizon, circle(radius: .47em, fill: ink, inset: 0pt, align(
    center + horizon,
    text(font: sans, stretch: 100%, style: "normal", weight: 700, size: .68em, fill: white, str(digit)),
  ))))
}

/// The square that marks a list item.
#let square-marker = box(baseline: -.16em, rect(width: .28em, height: .28em, fill: ink))

/// The chapter whose footnotes `inline` should look in.
#let current-footnotes = state("footnotes", ())

/// How large Fira Sans is set beside Gentium, so that their lowercase letters are the same height.
/// The web edition's `--sans-beside-serif` in src/book/book.css is the same.
#let beside-serif = .86em

/// How heavy a bold word is. Within light text it is semi-bold, because full bold is too great a jump.
/// The web edition's `--bold` in src/book/book.css is the same. Needs `context`.
#let bold-weight() = if text.weight in (300, "light") { 600 } else { 700 }

/// Typeset parsed markup. `voice` is what the surrounding text is set in: serif, condensed or hand.
/// `plain` is the weight of words marked as not bold.
#let inline(nodes, voice: "serif", plain: 400) = {
  let small(body, ..args) = if voice == "serif" { condensed(size: beside-serif, ..args, body) } else { condensed(..args, body) }
  for node in nodes {
    if type(node) == str { node; continue }
    let inside(voice: voice) = inline(node.children, voice: voice, plain: plain)
    let tag = node.tag
    if tag == "br" { linebreak() } else if tag == "b" or tag == "term" {
      if voice == "hand" { inside() } else { context small(weight: bold-weight(), hyphenate: false, inside(voice: "condensed")) }
    } else if tag == "i" { text(style: "italic", inside()) } else if tag == "r" {
      text(style: "normal", inside())
    } else if tag == "n" { text(weight: plain, inside()) } else if tag == "fr" {
      text(style: "italic", inside())
    } else if tag == "en" {
      if voice == "hand" { inside() } else { small(weight: 300, inside(voice: "condensed")) }
    } else if tag == "def" {
      box(stroke: (bottom: dotted(thickness: .8pt)), outset: (bottom: 2pt), inside())
    } else if tag == "hand" { text(font: hand, stretch: 100%, weight: 400, size: 1.35em, inside(voice: "hand")) } else if (
      tag == "caps"
    ) {
      if voice == "hand" { text(size: .66em, tracking: .04em, upper(inside())) } else { text(size: .88em, upper(inside())) }
    } else if tag == "u" { underline(offset: 1.5pt, inside()) } else if tag == "sup" { super(inside()) } else if (
      tag == "sub"
    ) { sub(inside()) } else if tag == "print" { inside() } else if tag == "web" { } else if tag == "blank" {
      let width = calc.max(28pt, int(node.attributes.w) * 4.1pt)
      h(2pt, weak: true)
      box(width: width, height: .9em, stroke: (bottom: dotted()), outset: (bottom: 2.5pt), align(center + bottom, text(
        font: hand,
        stretch: 100%,
        size: 1.4em,
        inside(voice: "hand"),
      )))
      h(2pt, weak: true)
    } else if tag == "fn" {
      let id = int(node.attributes.id)
      context footnote(inline(current-footnotes.get().at(id - 1), voice: "condensed"))
    } else if tag == "page" {
      let target = label(node.attributes.to)
      context link(target, numbering(
        if node.attributes.to.starts-with("introduction") { "i" } else { "1" },
        ..counter(page).at(target),
      ))
    } else { panic("No style for " + tag) }
  }
}

/// The spaced capitals that label a column, a group of rows or a kind of note. The content itself is
/// in sentence case.
#let label-capitals(..args, body) = text(tracking: .04em, ..args, upper(body))

/// The words of some parsed markup, with no styling.
#let plain-text(nodes) = nodes.map(node => if type(node) == str { node } else { plain-text(node.children) }).join("")
