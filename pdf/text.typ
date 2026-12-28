// Typefaces, colors, and the inline markup.
//
// The PDFs and the web edition set each kind of text alike, so change the two together.

#let sans = "Fira Sans"
#let serif = "Gentium Plus"
#let hand = "Caveat-Yamberen"
#let ink = luma(8%)
#let dotted(thickness: 1.1pt, paint: ink) = (paint: paint, thickness: thickness, dash: (0pt, thickness * 1.75), cap: "round")

/// What each bold weight of the sans is for. The web edition's `--weight-…` in src/index.css are the
/// same, and the list at the top of src/book/book.css says more.
#let weights = (number: 900, heading: 800, subheading: 700, strong: 600, label: 500, stress: 500)

/// Fira Sans Condensed, which Typst files under Fira Sans at 75% width.
#let condensed(..args, body) = text(font: sans, stretch: 75%, ..args, body)

/// A white number on a black disk.
#let circled(character) = {
  let digit = str.to-unicode(character) - str.to-unicode("❶") + 1
  // the box is as tall as a capital, so that the disk doesn't push its line away from the one above
  box(height: .64em, width: .94em, place(center + horizon, circle(radius: .47em, fill: ink, inset: 0pt, align(
    center + horizon,
    text(font: sans, stretch: 100%, style: "normal", weight: weights.strong, size: .68em, fill: white, str(digit)),
  ))))
}

/// The square that marks a list item.
#let square-marker = box(baseline: -.16em, rect(width: .28em, height: .28em, fill: ink))

/// How large Fira Sans is set beside Gentium, so that their lowercase letters are the same height.
/// The web edition's `--sans-beside-serif` in src/book/book.css is the same.
#let beside-serif = .86em

/// How heavy a bold word is. Within light text it is only medium, because anything heavier is too great
/// a jump, and text that is bold throughout keeps its weight. The web edition's `--bold` in
/// src/book/book.css is the same. Needs `context`.
#let bold-weight() = if text.weight in (300, "light") { weights.stress } else if text.weight in (400, "regular") {
  weights.strong
} else { text.weight }

/// Typeset parsed markup. `voice` is what the surrounding text is set in: serif, condensed, sans at its
/// regular width, or hand. Bold words and translations are condensed, except within the regular sans.
/// `plain` is the weight of words marked as not bold.
#let inline(nodes, voice: "serif", plain: 400) = {
  let small(body, ..args) = if voice == "serif" { condensed(size: beside-serif, ..args, body) } else if voice == "sans" {
    text(..args, body)
  } else { condensed(..args, body) }
  let small-voice = if voice == "sans" { "sans" } else { "condensed" }
  for node in nodes {
    // a line doesn't end between a hyphen and the ending it belongs to, as in -eɗaa or -<term>ugol</term>
    if type(node) == str { node.replace(regex("(^|[\\s(])-"), it => it.text + sym.wj); continue }
    let inside(voice: voice) = inline(node.children, voice: voice, plain: plain)
    let tag = node.tag
    if tag == "br" { linebreak() } else if tag == "b" or tag == "term" {
      if voice == "hand" { inside() } else { context small(weight: bold-weight(), hyphenate: false, inside(voice: small-voice)) }
    } else if tag == "i" { text(style: "italic", inside()) } else if tag == "r" {
      text(style: "normal", inside())
    } else if tag == "n" { text(weight: plain, inside()) } else if tag == "fr" {
      text(style: "italic", inside())
    } else if tag == "en" {
      if voice == "hand" { inside() } else { small(weight: 300, inside(voice: small-voice)) }
    } else if tag == "def" {
      box(stroke: (bottom: dotted(thickness: .8pt)), outset: (bottom: 2pt), inside())
    } else if tag == "hand" { text(font: hand, stretch: 100%, weight: 400, size: 1.35em, inside(voice: "hand")) } else if (
      tag == "caps"
    ) {
      if voice == "hand" {
        // smaller letters need thicker strokes to look as heavy as the others
        text(size: .66em, tracking: .04em, stroke: .022em + ink, upper(inside()))
      } else { text(size: .88em, upper(inside())) }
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
      footnote(inline(node.note, voice: "condensed"))
    } else if tag == "page" {
      let target = label(node.attributes.to)
      context link(target, numbering(
        if node.attributes.to.starts-with("introduction") { "i" } else { "1" },
        ..counter(page).at(target),
      ))
    } else if tag == "email" {
      link("mailto:" + node.children.join(), context small(weight: bold-weight(), hyphenate: false, inside(voice: small-voice)))
    } else { panic("No style for " + tag) }
  }
}

/// The spaced capitals that label a column, a group of rows or a kind of note. The content itself is
/// in sentence case.
#let label-capitals(..args, body) = {
  // an ordinal's ending stays in small letters, as in "1st", and rises only level with the numeral
  set super(baseline: -.2em)
  show super: lower
  show footnote: set super(baseline: -.42em)
  text(tracking: .04em, ..args, upper(body))
}

/// The words of some parsed markup, with no styling.
#let plain-text(nodes) = nodes.map(node => if type(node) == str { node } else { plain-text(node.children) }).join("")
