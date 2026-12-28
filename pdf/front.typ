// The cover, copyright page, contents and overview.

#import "text.typ": *
#import "rules.typ": *
#import "blocks.typ": *
#import "marginalia/lib.typ" as marginalia

#let page-of(target, style: "1") = context link(label(target), numbering(style, ..counter(page).at(label(target))))

/// A contents line: a name, dots, and a page number.
#let contents-line(body, target, style: "1") = block(spacing: 6pt, inset: (left: 14pt), {
  set text(size: 11pt)
  link(label(target), body)
  h(3pt)
  box(width: 1fr, repeat(gap: 2.2pt)[.])
  h(3pt)
  page-of(target, style: style)
})

#let contents-group(title, body) = {
  block(above: 19pt, below: 10pt, text(font: sans, weight: 800, size: 11.5pt, tracking: -.015em, title))
  body
}

/// The three lines that the 2001 cover sets what the book holds in, each given as the drawings that
/// part its items. The web edition runs the same items together with a drawing before each.
#let cover-lines = (("chicken", "speech"), ("hut", "book", "pencil", "cow"), ("key", "lightbulb"))

/// What the book holds: three centered lines, with a little drawing between neighboring things. The
/// longest line is `width` wide, and the others are opened up toward it without being justified. The
/// drawings share one scale. Bold is the headings' sans, not the condensed one of running text.
#let cover-includes(book, width) = context {
  let words(item) = for node in item.text {
    if type(node) != str and node.tag == "b" {
      text(font: sans, weight: 800, size: beside-serif, inline(node.children, voice: "sans"))
    } else { inline((node,)) }
  }
  let parting(name, gap) = {
    let name = "icon-" + name
    let height = book.drawings.at(name).height * .034em
    h(gap)
    box(height: height, baseline: height / 2 - .3em, image(art-path(name), height: height))
    h(gap)
  }
  let lines = {
    let rest = book.cover.includes
    for drawings in cover-lines {
      ((items: rest.slice(0, drawings.len() + 1), drawings: drawings),)
      rest = rest.slice(drawings.len() + 1)
    }
    assert(rest.len() == 0, message: "The cover's lines don't hold everything in content/cover.json")
  }
  let line(spec, gap: .3em, space: 0pt) = box(text(spacing: 100% + space, spec
    .items
    .enumerate()
    .map(((index, item)) => if index > 0 { parting(spec.drawings.at(index - 1), gap) } + words(item))
    .join()))
  set text(size: text.size * (width / calc.max(..lines.map(spec => measure(line(spec)).width))))
  set par(leading: .4em)
  context lines
    .map(spec => {
      // a short line takes a little more room around its drawings first, then between its words
      let extra = calc.max(width * .95 - measure(line(spec)).width, 0pt)
      let sides = 2 * spec.drawings.len()
      let opened = calc.min(extra / sides, .25em.to-absolute())
      let spaces = spec.items.map(item => plain-text(item.text).split(" ").len() - 1).sum()
      let space = calc.min((extra - opened * sides) / spaces, .35em.to-absolute())
      line(spec, gap: .3em + opened, space: space)
    })
    .join(linebreak())
}

#let front-matter(book, size, running-foot, margin-rule) = {
  let picture-width = size.width * .94
  // the title and the lines under it make one box, as wide beside the picture as on the 2001 cover
  let words-width = picture-width * .87
  page(margin: 0pt, footer: none, {
    set align(center)
    v(size.height * .035)
    image(art-path("cover"), width: picture-width)
    v(1fr)
    context {
      let title(size) = text(font: sans, weight: 800, size: size, tracking: .025em, upper(inline(book.cover.subtitle)))
      title(20pt * (words-width / measure(title(20pt)).width))
    }
    v(14pt, weak: true)
    cover-includes(book, words-width)
    v(size.height * .06)
  })
  page(footer: none, align(bottom, {
    set text(font: sans, stretch: 75%, size: 9pt)
    set par(spacing: 1em)
    block(width: 72%)[
      © 2001 Herb Caudill and Ousmane Besseko Diallo. The authors hereby grant permission to reproduce this book in whole or in part, as long as this notice is included in all subsequent copies.

      Last updated May 2001. Reset in new type, December 2026.

      U.S. Peace Corps, Conakry, Guinea.

      Available online at #link("https://pular.herbcaudill.com")[*pular.herbcaudill.com*]
    ]
  }))
  page(footer: none, background: margin-rule, {
    // Gentium Plus has nothing between regular and bold; this is its successor's medium
    block(below: 30pt, text(font: "Gentium", weight: 500, size: 32pt)[Contents])
    let of(kind) = book.chapters.filter(chapter => chapter.kind == kind)
    let headings(chapter, level: 3) = chapter
      .sections
      .map(section => section.blocks)
      .flatten()
      .filter(item => item.type == "heading" and item.level == level and "only" not in item)
    contents-group([Introduction], for chapter in of("introduction") {
      for item in headings(chapter) { contents-line(inline(item.text), chapter.id + "/" + item.id, style: "i") }
      contents-line([Overview], "overview", style: "i")
    })
    for (kind, title) in (competence: [Competences], text: [Texts]) {
      contents-group(title, for chapter in of(kind) { contents-line([\[ #inline(chapter.topic) \]], chapter.id) })
    }
    contents-group([Reference tables], for chapter in of("reference") {
      for item in headings(chapter) { contents-line(inline(item.text), chapter.id + "/" + item.id) }
    })
  })
}

/// Two tables that show the whole book at a glance.
#let overview(book, size, running-foot) = {
  let foot = running-foot(text(font: sans, weight: 800, size: 7.6pt)[OVERVIEW], numbering: "i")
  set page(background: none, footer: foot)
  pagebreak(weak: true)
  let chapters = book.chapters.filter(chapter => "number" in chapter)
  let list-of(chapter, head) = {
    let group = chapter.at("contents", default: ()).find(group => lower(plain-text(group.head)) == head)
    if group == none { return [] }
    set par(leading: .35em)
    list(spacing: 2.6pt, body-indent: 3.5pt, marker: square-marker, ..group.items.map(entry => link(
      label(chapter.id + "/" + entry.to),
      inline(entry.text, voice: "condensed"),
    )))
  }
  let side(body, count) = (rowspan: count, align: center + horizon, body: rotate(-90deg, reflow: true, text(
    size: 8pt,
    tracking: .5em,
    upper(body),
  )))
  let rows(cells) = {
    let result = ()
    for (kind, name) in (competence: [Competences], text: [Texts]) {
      let group = chapters.filter(chapter => chapter.kind == kind)
      for (index, chapter) in group.enumerate() {
        let number = text(font: sans, weight: 900, size: 9pt, str(chapter.number))
        result.push((
          ..if index == 0 { (side(name, group.len()),) },
          (align: center + horizon, body: number),
          ..cells(chapter).map(body => (body: body)),
        ))
      }
    }
    result
  }
  let head(name, ..args) = (
    ..args.named(),
    heading: true,
    body: text(font: sans, stretch: 75%, weight: 700, size: 7.4pt, label-capitals(name)),
  )
  // the line that parts the competences from the texts
  let parting = 1 + chapters.filter(chapter => chapter.kind == "competence").len()
  marginalia.wideblock({
    [#block(below: 9pt, heading(level: 1)[Overview])#label("overview")]
    set text(font: sans, stretch: 75%, size: 7.1pt)
    ruled-table(
      rules: (columns: (heavy: (1,), dashed: (3, 4)), rows: (double: (1, parting))),
      columns: (auto, auto, 1.25fr, 1.1fr, 1fr, .75fr),
      inset: (x: 4.5pt, y: 3.6pt),
      (
        ("", "", "Vocabulary", "Grammar", "Cultural notes", "Key words").map(name => head(name)),
        ..rows(chapter => ("vocabulary", "grammar", "cultural notes", "key words").map(name => list-of(chapter, name))),
      ),
    )
  })
  pagebreak()
  marginalia.wideblock({
    set text(size: 10.5pt)
    ruled-table(
      rules: (columns: (heavy: (1,), dashed: (4,)), rows: (heavy: (1, parting))),
      columns: (auto, auto, auto, 1.2fr, 1fr, auto),
      inset: (x: 8pt, y: 12pt),
      align: horizon,
      (
        (head(""), head(""), head("Theme"), head("Title", colspan: 2), head("Page")),
        ..rows(chapter => (
          text(font: sans, weight: 700, size: beside-serif, inline(chapter.topic)),
          inline(chapter.title),
          text(style: "italic", size: 9.4pt, inline(chapter.english)),
          page-of(chapter.id),
        )),
      ),
    )
  })
}
