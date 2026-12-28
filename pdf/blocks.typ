// How each kind of block in a chapter is laid out.

#import "text.typ": *
#import "rules.typ": *
#import "marginalia/lib.typ" as marginalia

#let book = json("/pdf/.build/book.json")
#let art-path(name) = "/pdf/.build/art/" + name + ".svg"

/// The margins above and below the text.
#let page-top = 42pt
#let page-bottom = 62pt

/// Start a new page unless there is this much room left on this one. An empty block that size moves
/// to the next page by itself, so nothing has to look up its own position.
#let need-room(height) = {
  block(breakable: false, height: height, above: 0pt, below: 0pt)
  v(-height)
}

// TITLES

#let icons = (vocabulary: "icon-speech", grammar: "icon-book", exercises: "icon-pencil")

/// A handwritten section title with its drawing, such as Vocabulary.
#let section-title(body) = {
  let name = lower(if body.has("text") { body.text } else { "" })
  block(above: 0pt, below: 12pt, sticky: true, grid(
    columns: (auto, auto),
    column-gutter: 9pt,
    align: horizon,
    if name in icons { image(art-path(icons.at(name)), height: if name == "exercises" { 15pt } else { 24pt }) },
    text(font: hand, stretch: 100%, weight: 400, size: 33pt, body),
  ))
}

/// A bold title over a dotted line. There is more space above it than below, so that it reads with
/// the text that follows.
#let ruled-title(body, size: 10pt, above: 22pt, below: 10pt) = block(
  width: 100%,
  above: above,
  below: below,
  sticky: true,
  inset: (bottom: size * .58),
  stroke: (bottom: dotted(thickness: size * .12)),
  {
    // the lines of a heading that wraps are set tightly, so that they read as one
    set par(justify: false, leading: .4em)
    text(font: sans, stretch: 100%, weight: weights.heading, size: size, hyphenate: false, body)
  },
)

/// "Competence 5 [ FOOD ]"
#let running-label(chapter, scale: 1) = {
  set text(font: sans, stretch: 100%, weight: weights.subheading, size: 7.6pt * scale)
  if chapter.kind == "text" [Text] else [Competence]
  h(.35em)
  text(size: 2em, weight: weights.number, str(chapter.number))
  h(.5em)
  [\[ ]
  upper(inline(chapter.topic))
  [ \]]
}

/// A drawing's width: the cartoons fill the column, small drawings keep their size.
#let art-width(name, available) = {
  let drawn = book.drawings.at(name)
  if "share" in drawn { available * drawn.share } else if drawn.width > 2000 { available } else {
    calc.min(drawn.width * .1288pt, available)
  }
}

#let art(name, width: auto) = layout(size => image(art-path(name), width: if width == auto { art-width(name, size.width) } else { width }))

// MARGIN

#let note-labels = (
  wisdom: ("icon-cow", "Ancient wisdom\nof the Fulɓe"),
  key: ("icon-key", "Key\nwords"),
  culture: ("icon-hut", "Cultural\nnotes"),
  note: ("icon-lightbulb", "Please\nnote"),
)

/// The size of everything in the margin but titles and labels.
#let margin-size = 7.8pt

/// Put something in the margin beside the current line.
#let in-margin(body) = marginalia.note(
  counter: none,
  numbering: none,
  shift: true,
  keep-order: true,
  alignment: "top",
  text-style: (font: sans, stretch: 75%, weight: 300, size: margin-size, fill: ink, hyphenate: false),
  par-style: (leading: .66em, spacing: 1.5em, justify: false),
  body,
)

/// The space around an example in a margin note, and before a new explanation that follows examples.
#let phrase-gap = 7.5pt
#let explanation-gap = 14pt

/// A margin note's own title, one size up from its label.
#let note-heading(nodes, target: none) = {
  ruled-title(inline(nodes, voice: "condensed"), size: 8.4pt, above: 20pt, below: 9.5pt)
  if target != none { place(top, [#metadata("note")#label(target)]) }
}

/// Part of a margin note. `previous` is the type of the part before it.
#let note-block(item, chapter, previous: none) = {
  let kind = item.type
  if kind == "heading" { note-heading(item.text, target: chapter.id + "/" + item.id) } else if kind == "p" {
    if previous == "phrase" { v(explanation-gap, weak: true) }
    par(inline(item.text, voice: "condensed"))
  } else if kind == "proverb" {
    block(above: 17pt, below: 14pt, text(font: hand, stretch: 100%, weight: 400, size: 21.5pt, {
      set par(leading: .28em)
      inline(item.pular, voice: "hand")
    }))
    block(below: 16pt, text(weight: 300, style: "italic", inline(item.english, voice: "condensed")))
  } else if kind == "phrase" {
    block(breakable: false, above: phrase-gap, below: phrase-gap, {
      set par(leading: .45em)
      text(weight: weights.strong, inline(item.pular, voice: "condensed"))
      linebreak()
      text(weight: 300, style: "italic", inline(item.english, voice: "condensed"))
    })
  } else if kind == "list" {
    list(indent: 0pt, body-indent: 5pt, marker: square-marker, ..item.items.map(entry => inline(
      entry,
      voice: "condensed",
    )))
  } else if kind == "art-title" {
    block(width: 100%, fill: luma(20%), inset: (x: 5pt, y: 3pt), above: 9pt, below: 5pt, text(
      font: sans,
      stretch: 100%,
      fill: white,
      size: 6.6pt,
      weight: weights.subheading,
      upper(inline(item.text)),
    ))
  } else if kind == "art" { image(art-path(item.art), width: 100%) } else { panic("No margin style for " + kind) }
}

#let note(item, chapter) = in-margin(block(inset: (bottom: 10pt), {
  // the space under it sets one note clearly further from the next than its own parts are apart;
  // here rather than in the clearance, which would also spread out a story's glosses
  if "title" in item {
    block(below: 14pt, text(font: serif, stretch: 100%, size: 12pt, inline(item.title)))
  }
  let (icon, label) = note-labels.at(item.icon)
  grid(
    columns: (auto, 1fr),
    column-gutter: 5pt,
    // the label's last line stands level with the foot of its drawing
    align: bottom,
    image(art-path(icon), height: if item.icon == "key" { 11pt } else { 20pt }),
    text(font: sans, stretch: 100%, weight: weights.subheading, size: 6.8pt, {
      set par(leading: .45em)
      label-capitals(tracking: .05em, label)
    }),
  )
  // a proverb, in large handwriting, needs more room under the label than text does
  v(if item.blocks.first().type == "proverb" { 17pt } else { 13pt }, weak: true)
  for (index, part) in item.blocks.enumerate() {
    note-block(part, chapter, previous: if index > 0 { item.blocks.at(index - 1).type })
  }
}))

#let gloss(item) = in-margin({
  set par(leading: .45em, spacing: .95em, hanging-indent: 7pt)
  set text(weight: 300, style: "italic")
  for entry in item.entries { par(inline(entry, voice: "condensed")) }
})

// GRAMMAR

/// A brace drawn as tall as the rows it joins.
#let is-brace(nodes) = nodes.len() == 1 and nodes.at(0) in ("{", "}")
#let brace(nodes) = text(font: serif, size: 22pt, baseline: -1pt, nodes.at(0))

/// The lines of one entry in a word or phrase list sit closer together than two entries do.
#let entry-leading = .4em
#let entry-gap = 8pt
/// How close entries may come, where that saves a page, and how much the space over and under a
/// heading may close up with them.
#let tight-entry-gap = 6.5pt
#let heading-give = 3pt
/// The space after the last entry of a list, which can give up as much again as two entries can.
#let list-end-gap = 16pt
// A list set as a table is tighter, so that the long list of numbers fits its column on A4, and has
// narrow sides so that few of its entries wrap.
#let table-entry-leading = .3em
#let table-entry-gap = 4.5pt

/// The space between two rows of examples.
#let examples-gap = 6.4pt

/// Example sentences beside their translations. Examples that come straight before or after others
/// (`joins-previous`, `joins-next`) read as the same list.
#let examples(item, joins-previous: false, joins-next: false) = block(
  above: if joins-previous { examples-gap } else { 9pt },
  below: if joins-next { examples-gap } else { 11pt },
  breakable: item.rows.len() > 6,
  inset: (left: 24pt),
  layout(size => {
    let styled(cell, column) = {
      set par(leading: .54em)
      if is-brace(cell) { return brace(cell) }
      let english = column == "english"
      condensed(
        size: 9.3pt,
        weight: if english { 300 } else { 400 },
        style: if english { "italic" } else { "normal" },
        inline(cell, voice: "condensed"),
      )
    }
    let count = item.columns.len()
    let widest(index) = calc.max(..item.rows.map(row => measure(styled(row.at(index), item.columns.at(index))).width))
    let columns = if count == 1 { (1fr,) } else if count == 2 {
      (calc.max(calc.min(widest(0) + 4pt, size.width * .5), size.width * .32), 1fr)
    } else { (auto,) * (count - 1) + (1fr,) }
    grid(
      columns: columns,
      column-gutter: 15pt,
      row-gutter: examples-gap,
      align: (_, _) => top + left,
      ..item.rows.map(row => row.enumerate().map(((index, cell)) => styled(cell, item.columns.at(index)))).flatten(),
    )
  }),
)

#let hatching = tiling(size: (5pt, 5pt), place(line(start: (0%, 100%), end: (100%, 0%), stroke: .4pt + luma(175))))

/// Is this cell all handwriting?
#let is-handwritten(nodes) = nodes.len() == 1 and type(nodes.at(0)) != str and (
  nodes.at(0).tag == "hand" or is-handwritten(nodes.at(0).children)
)

/// Is this cell a label?
#let is-heading(cell) = cell.kind in ("head", "head2", "vert")

/// Does this row label the columns under it, rather than hold forms of its own? The same rule as in
/// src/book/GrammarTable.tsx.
#let is-column-headings(rows, index) = (
  rows.at(index).all(cell => is-heading(cell) or cell.text.len() == 0)
    or (index == 0 and is-heading(rows.at(0).at(0)) and not rows.slice(1, calc.min(2, rows.len())).any(row => is-heading(row.at(0))))
)

/// How many rows at the top head the columns, counting any that one of their cells reaches down
/// into. The same rule as in src/book/countHeadingRows.ts.
#let count-heading-rows(rows) = {
  let count = 0
  while count < rows.len() and is-column-headings(rows, count) { count += 1 }
  let index = 0
  while index < count {
    count = calc.max(count, ..rows.at(index).map(cell => index + cell.at("rowspan", default: 1)))
    index += 1
  }
  // a table of nothing but headings has no rows for them to head
  if count < rows.len() { count } else { 0 }
}

/// A table's name, in spaced serif capitals like the printed book's, no wider than the table.
#let table-caption(nodes, body) = block(below: 6pt, sticky: true, layout(size => block(
  width: calc.min(measure(body).width, size.width),
  {
    set par(leading: .5em)
    text(font: serif, stretch: 100%, weight: 400, size: 8.6pt, label-capitals(tracking: .18em, inline(nodes)))
  },
)))

/// How wide a table is at the least, given the width of the text it belongs to. It takes the same share
/// of that as in the 2001 book, all of it unless its `width` says otherwise. One without lines is a list,
/// and keeps its columns close together.
#let table-width(item, available) = if item.rules != "none" { item.at("width", default: 1) * available }

/// A table. `small` is for the reference tables; with a `width`, it is at least that wide, and needs `context`.
/// `entries` marks a table that is a list in a vocabulary section, whose rows are spaced like one.
#let data-table(item, small: false, width: none, entries: false) = {
  let scale = if small { .84 } else { 1 }
  let count = item.rows.at(0).map(cell => cell.at("colspan", default: 1)).sum()
  let in-margin = item.at("margin", default: false)
  let heading-size = if in-margin { 6pt } else { 7.4pt }
  let serif-size = 9.6pt
  let is-serif(cell) = cell.kind in ("text", "example") and not small and not in-margin
  // sans words beside serif ones are set to match them
  let has-serif = item.rows.flatten().any(cell => is-serif(cell) and cell.text.len() > 0 and not is-brace(cell.text))
  let styled(cell) = {
    let kind = cell.kind
    let sans-size(alone) = if in-margin { margin-size } else if has-serif and not is-handwritten(cell.text) { serif-size * beside-serif.em } else { alone * scale }
    // in a heading, what isn't bold is light
    let body = inline(
      cell.text,
      voice: if is-serif(cell) { "serif" } else { "condensed" },
      plain: if is-heading(cell) { 300 } else { 400 },
    )
    // a heading's lines are set tightly, as in the printed book; the web's line height matches
    set par(leading: if is-heading(cell) { .21em } else if entries { table-entry-leading } else { .54em })
    set text(weight: 400)
    if is-brace(cell.text) { brace(cell.text) } else if kind in ("head", "head2") {
      condensed(size: heading-size * scale, weight: weights.label, label-capitals(body))
    } else if kind == "vert" {
      rotate(-90deg, reflow: true, condensed(size: heading-size * scale, weight: weights.label, label-capitals(body)))
    } else if kind in ("form", "strong", "word") { condensed(size: sans-size(9.2pt), weight: weights.strong, body) } else if (
      kind in ("thin", "english")
    ) { condensed(size: sans-size(9pt), weight: 300, style: "italic", body) } else if kind == "pular" { condensed(size: sans-size(9.2pt), body) } else if (
      kind == "list"
    ) { condensed(size: sans-size(8.6pt), body) } else if in-margin { condensed(size: margin-size, weight: 300, body) } else if small {
      condensed(size: 7.8pt, body)
    } else {
      text(size: serif-size, body)
    }
  }
  let ruled = item.rules != "none"
  let (x, y) = if item.at("roomy", default: false) { (9pt, 8pt) } else if entries { (3pt, table-entry-gap / 2) } else {
    // a table with many columns needs the room for its words
    (if in-margin { 2.2pt } else if count > 8 { 4.5pt } else if small { 5pt } else if ruled { 7.5pt } else { 6pt }, if ruled { 4.4pt } else { 1.6pt })
  }
  let rows = item
    .rows
    .enumerate()
    .map(((index, row)) => {
      // column headings sit at the foot of their row, so long ones and short ones share a line
      let vertical = if is-column-headings(item.rows, index) { bottom } else { horizon }
      // a row with a brace of its own starts a new group
      let above = if not ruled and index > 0 and row.any(cell => is-brace(cell.text)) { 9pt } else { y }
      row.map(cell => (
        body: styled(cell),
        heading: cell.kind in ("head", "head2"),
        ruled-right: cell.at("ruledRight", default: false),
        colspan: cell.at("colspan", default: 1),
        rowspan: cell.at("rowspan", default: 1),
        // a page breaks between groups of rows, not inside one
        breakable: false,
        align: (if small { center } else { left }) + vertical,
        inset: (x: x, top: above, bottom: y),
        fill: if cell.at("shade", default: false) == "hatch" { hatching } else if cell.at("shade", default: false) == "dark" {
          luma(85%)
        } else if cell.at("shade", default: false) == true { luma(93%) },
      ))
    })
  let body = ruled-table(rules: item.rules, columns: (auto,) * count, header: count-heading-rows(item.rows), width: width, rows)
  if "title" in item { table-caption(item.title, body) }
  body
}

/// Is this a reference table too long to fit on a page?
#let is-longer-than-a-page(item) = item.type == "table" and item.rows.len() > 40

/// A reference table, as wide as the text, or as the text and the margin together if it is `wide`.
#let reference-table(item) = {
  let body = layout(size => data-table(item, small: true, width: table-width(item, size.width)))
  // On the pages after its first, a long table has its title again. The header is there on the first
  // page too, but empty.
  let body = if "continued" in item {
    [#metadata(none)<long-table>]
    grid(
      columns: 1fr,
      grid.header(repeat: true, context {
        let start = query(selector(<long-table>).before(here())).last(default: none)
        if start != none and start.location().page() < here().page() {
          heading(level: 3, outlined: false, bookmarked: false, inline(item.continued))
          v(10pt)
        }
      }),
      body,
    )
  } else { body }
  // white, to cover the dotted line beside the margin
  if item.at("wide", default: false) { marginalia.wideblock(block(fill: white, body)) } else { body }
}

// VOCABULARY

/// A unit as a block, with its gap closed up by `squeeze`, from none of what it can give (0) to all
/// of it (1).
#let set-unit(unit, squeeze: 0) = block(width: 100%, inset: (bottom: unit.gap - unit.give * squeeze), unit.body)

/// Pour units into `n` even columns, over as many pages as they need. Each unit is a row; one that is
/// `sticky`, such as a title, stays with the rows after it. Margin notes travel with the unit they
/// precede. Where closing up the gaps saves a page, they close as little as will do it, so that a few
/// rows don't run on to a page of their own.
/// Under a section title at the top of a page, `below-title` is whatever comes between the two; the
/// room left is then known without looking up a position, which keeps the layout from chasing itself.
/// `footnotes` is what will be at the foot of that page.
#let balanced(units, n: 2, gutter: 18pt, below-title: none, footnotes: none) = layout(size => context {
  let width = (size.width - gutter * (n - 1)) / n
  let heights-at(squeeze) = units.map(unit => measure(width: width, set-unit(unit, squeeze: squeeze)).height)
  let full = page.height - page-top - page-bottom
  let bottom = full + page-top
  let here-left = if below-title == none { bottom - here().position().y } else {
    let reserve = if footnotes == none { 0pt } else { measure(width: size.width, footnotes).height + 10pt }
    // the title with the space under it, and the space under whatever follows it
    let title = measure(width: size.width, section-title[Vocabulary]).height + 12pt
    let between = measure(width: size.width, below-title).height
    // and what the margin notes and the space between paragraphs take besides
    full - title - between - (if between > 0pt { 10pt } else { 0pt }) - reserve - 12pt
  }
  // Fill columns of one height; returns the rows in each column and the first row left over.
  let fill(heights, from, height) = {
    let columns = ()
    let index = from
    for _ in range(n) {
      let rows = ()
      let used = 0pt
      while index < units.len() {
        let need = heights.at(index)
        let ahead = index
        let kept = 0
        while ahead + 1 < units.len() and (units.at(ahead).sticky or (kept > 0 and kept < 3)) {
          ahead += 1
          kept += 1
          need += heights.at(ahead)
        }
        if used + need > height { break }
        // a title at the top of a column needs no space over it
        rows.push(index)
        used += heights.at(index)
        index += 1
      }
      columns.push(rows)
    }
    (columns, index)
  }
  let first-room = if here-left < 150pt { full } else { here-left }
  let count-pages(heights) = {
    let (from, room, pages) = (0, first-room, 0)
    while from < units.len() {
      let next = fill(heights, from, room).at(1)
      if next == from { panic("A row is taller than the page") }
      (from, room, pages) = (next, full, pages + 1)
    }
    pages
  }
  let squeezes = (0, .25, .5, .75, 1)
  let fewest = count-pages(heights-at(1))
  let squeeze = squeezes.find(squeeze => count-pages(heights-at(squeeze)) == fewest)
  let heights = heights-at(squeeze)
  let from = 0
  let room = first-room
  while from < units.len() {
    let (columns, next) = fill(heights, from, room)
    if next == units.len() {
      let (low, high) = (0pt, room)
      for _ in range(12) {
        let middle = (low + high) / 2
        if fill(heights, from, middle).at(1) == units.len() { high = middle } else { low = middle }
      }
      columns = fill(heights, from, high).at(0)
    }
    block(breakable: false, spacing: 0pt, width: 100%, {
      for index in range(from, next) { for item in units.at(index).at("notes", default: ()) { item } }
      grid(columns: (width,) * n, column-gutter: gutter, ..columns.map(rows => stack(..rows.map(index => set-unit(units.at(index), squeeze: squeeze)))))
    })
    from = next
    room = full
  }
})

/// A row for `balanced`, with the space under it and how much of that space it can give up.
#let unit(body, sticky: false, notes: (), gap: entry-gap, give: 0pt) = (
  body: body,
  gap: gap,
  give: give,
  sticky: sticky,
  notes: notes,
)

/// A row of a word or phrase list, the last of which is set apart from what follows.
#let entry-unit(body, last: false) = {
  let give = entry-gap - tight-entry-gap
  unit(body, gap: if last { list-end-gap } else { entry-gap }, give: if last { 2 * give } else { give })
}

/// Rows of words and meanings, with four-column lists read down one pair and then the other.
#let vocabulary-rows(item) = if item.columns.len() == 4 {
  item.rows.map(row => row.slice(0, 2)) + item.rows.map(row => row.slice(2)).filter(row => row.any(cell => cell.len() > 0))
} else { item.rows }

/// The space between a list's columns, and how much more its longest word is given where there is room.
#let word-gutter = 7pt
#let word-room = 6pt

/// The rows of a word list, each its own unit. As on the web, the words' column is only as wide as the
/// longest of them needs, so that a meaning is close to its word; a very long one wraps instead.
/// `together` is the lists under the same heading, which line up with it.
#let vocabulary-units(item, chapter, together: ()) = {
  let count = item.columns.len()
  // the widest each column but the last may be; examples keep to it, so that lists of them line up
  let limits = if count == 3 { (32%, 32%) } else { (44%,) }
  let styled(cell, index, head: false) = {
    set par(leading: entry-leading)
    if head { condensed(size: 7.6pt, weight: weights.label, label-capitals(inline(cell, voice: "condensed"))) } else if (
      item.columns.at(index) == "pular"
    ) { condensed(size: 9pt, weight: weights.strong, inline(cell, voice: "condensed")) } else {
      condensed(size: 9pt, weight: 300, style: "italic", inline(cell, voice: "condensed"))
    }
  }
  let rows = vocabulary-rows(item)
  let shared = if count == 3 or together.len() == 0 { rows } else { together.map(vocabulary-rows).join() }
  let cells(row, head: false) = layout(size => {
    let widest(index) = calc.max(
      ..shared.map(row => measure(styled(row.at(index), index)).width),
      if "head" in item { measure(styled(item.head.at(index), index, head: true)).width } else { 0pt },
    )
    let widths = limits.enumerate().map(((index, limit)) => {
      let most = limit * size.width
      if item.type == "vocab" { calc.min(widest(index) + word-room, most) } else { most }
    })
    grid(
      columns: (..widths, 1fr),
      column-gutter: word-gutter,
      ..row.enumerate().map(((index, cell)) => styled(cell, index, head: head)),
    )
  })
  let units = ()
  if "head" in item { units.push(unit(cells(item.head, head: true), sticky: true)) }
  units + rows.enumerate().map(((index, row)) => entry-unit(cells(row), last: index == rows.len() - 1))
}

#let phrase-units(item) = {
  item
  .rows
  .enumerate()
  .map(((index, (pular, english))) => entry-unit(last: index == item.rows.len() - 1, {
    set par(leading: entry-leading)
    condensed(size: 9pt, weight: weights.strong, inline(pular, voice: "condensed"))
    linebreak()
    condensed(size: 9pt, weight: 300, style: "italic", inline(english, voice: "condensed"))
  }))
}

#let vocabulary-columns = (food: 3, travel-directions: 3, shopping: 3)

/// The numbers of the footnotes marked anywhere in some content.
#let footnote-ids(value) = if type(value) == array {
  value.map(footnote-ids).flatten()
} else if type(value) == dictionary {
  if value.at("tag", default: none) == "fn" { (int(value.attributes.id),) } else { footnote-ids(value.values()) }
} else { () }

/// The lists of words and meanings that share a heading with one of them, itself included. The same rule
/// as in src/book/listsTogether.ts.
#let lists-together(blocks, index) = {
  let headings = blocks.enumerate().filter(((_, item)) => item.type == "heading").map(((at, _)) => at)
  let start = headings.rev().find(at => at < index)
  let end = headings.find(at => at > index)
  blocks
    .slice(if start == none { 0 } else { start }, end)
    .filter(item => item.type == "vocab" and item.columns.len() != 3)
}

#let vocabulary-section(blocks, chapter) = {
  let units = ()
  let notes = ()
  let lead = ()
  let after-table = false
  for (index, item) in blocks.enumerate() {
    if item.type == "note" { notes.push(note(item, chapter)); continue }
    if item.type == "p" and units.len() == 0 { lead.push(par(inline(item.text))); continue }
    // more space over a heading than the gap that ends what is before it; inside that unit, so that
    // it takes no room over a heading at the top of a column
    if item.type == "heading" and units.len() > 0 {
      units.last().gap += 6pt
      units.last().give += heading-give
    }
    let made = if item.type == "heading" {
      (
        unit(sticky: true, gap: 7.5pt, give: heading-give, [
          #show heading: it => ruled-title(it.body, size: 9.4pt, above: 0pt, below: 0pt)
          #heading(level: 3, inline(item.text))#label(chapter.id + "/" + item.id)
        ]),
      )
    } else if item.type == "vocab" {
      vocabulary-units(item, chapter, together: lists-together(blocks, index))
    } else if item.type == "phrases" {
      phrase-units(item)
    } else if item.type == "p" { (unit(par(inline(item.text)), gap: 9pt),) } else if item.type == "examples" {
      vocabulary-units(item, chapter)
    } else if item.type == "art" { (unit(image(art-path(item.art), width: 100%), gap: 12pt),) } else if (
      item.type == "table"
    ) { (entry-unit(data-table(item, entries: true)),) } else {
      panic("No vocabulary style for " + item.type)
    }
    // a remark under a table stays with it
    if item.type == "p" and after-table { units.at(-1).sticky = true }
    after-table = item.type == "table"
    made.at(0).notes = notes
    notes = ()
    units += made
  }
  for part in lead { part }
  for item in notes { item }
  // footnotes take room at the foot of the page
  let ids = footnote-ids(blocks)
  let footnotes = if ids.len() > 0 {
    set text(font: sans, stretch: 75%, size: 7.8pt)
    // each with the space over it, its raised number included
    for id in ids { block(spacing: 5pt, inset: (top: 3pt), inline(chapter.footnotes.at(id - 1), voice: "condensed")) }
  }
  if units.len() > 0 {
    balanced(units, n: vocabulary-columns.at(chapter.id, default: 2), below-title: [#for part in lead { part }], footnotes: footnotes)
  }
}

// EXERCISES

#let line-height = 17pt

/// A dotted line to write on, with an example answer in handwriting if there is one.
#let answer-line(nodes, label: none) = grid(
  columns: if label == none { (1fr,) } else { (auto, 1fr) },
  column-gutter: 4pt,
  align: bottom,
  ..if label != none { (text(font: sans, stretch: 100%, weight: weights.strong, size: 7.6pt, inline(label)),) } else { () },
  layout(size => {
    set par(leading: .16em)
    let written = text(font: hand, size: 14.5pt, inline(nodes, voice: "hand"))
    let height = calc.max(line-height, measure(width: size.width - 6pt, written).height + 5pt)
    block(width: 100%, height: height, stroke: (bottom: dotted()), inset: (x: 3pt, bottom: 2.6pt), align(bottom, written))
  }),
)

#let render-answer(answer) = if type(answer) == dictionary { answer-line(answer.text, label: answer.label) } else {
  answer-line(answer)
}

#let number-mark(index) = text(font: sans, stretch: 100%, weight: weights.strong, size: 7pt, str(index + 1))

/// The number hangs in the indent as part of the first line, so it shares that line's baseline.
#let numbered(index, body, leading: .62em) = par(leading: leading, hanging-indent: 14pt, box(width: 14pt, number-mark(index)) + body)

#let items(item) = {
  let entries = item.items.enumerate(start: item.at("start", default: 1) - 1).map(((index, entry)) => {
    let prompt = numbered(index, inline(entry.prompt), leading: .5em)
    unit(gap: if entry.answers.len() > 0 { 8pt } else if entry.prompt.any(node => type(node) != str and node.tag == "br") { 7pt } else { 5.5pt }, {
      prompt
      if entry.answers.len() > 0 { block(above: 1pt, inset: (left: 14pt), stack(..entry.answers.map(render-answer))) }
    })
  })
  let short = item.items.all(entry => entry.answers.len() == 0 and plain-text(entry.prompt).len() < 75)
  if short and entries.len() > 12 {
    need-room(150pt)
    v(9pt, weak: true)
    balanced(entries, n: 2)
  } else {
    for entry in entries { block(breakable: false, spacing: 0pt, set-unit(entry)) }
  }
}

#let matching(item) = {
  let letter(index) = "abcdefghijklmnopqrstuvwxyz".at(index)
  let cell(name, value, index) = if name == "mark" {
    box(width: 100%, stroke: (bottom: dotted()), align(center + bottom, {
      box(height: 14pt)
      text(font: hand, size: 14pt, inline(value, voice: "hand"))
    }))
  } else if name == "answer" { answer-line(value) } else if name == "prompt" {
    numbered(index, inline(value))
  } else {
    grid(columns: (11pt, 1fr), if value.len() > 0 { text(font: sans, stretch: 100%, weight: weights.strong, size: 7pt, letter(index)) }, condensed(size: beside-serif, inline(
      value,
      voice: "condensed",
    )))
  }
  let widths = (mark: 30pt, prompt: 1fr, answer: .7fr, match: 1fr)
  grid(
    columns: item.columns.map(name => widths.at(name)),
    column-gutter: 9pt,
    align: bottom,
    row-gutter: 3pt,
    ..item.rows.enumerate().map(((index, row)) => row.enumerate().map(((column, value)) => cell(item.columns.at(column), value, index))).flatten(),
  )
}

/// Is this cell several lines rather than one parsed string?
#let is-lines(cell) = cell.len() > 0 and cell.all(part => type(part) == array)

#let answer-grid(item) = {
  let drills = item.columns.all(name => name == "answer")
  let numbered-rows = not drills
  let styled(name, cell, number: none, ruled: false) = if name == "answer" {
    if is-lines(cell) { stack(..cell.map(answer-line)) } else { answer-line(cell) }
  } else {
    // under a question, any further line is one to answer on
    let (question, ..written) = if is-lines(cell) { cell } else { (cell,) }
    let prompt = inline(question)
    // beside a line to write on, printed lines are spread to stand level with it and what is above it
    let spread = ruled and written.len() == 0
    let leading = if spread { line-height - 9pt } else { .5em }
    let asked = block(inset: (bottom: if spread { 4pt } else { 1.5pt }), if number == none { par(leading: leading, prompt) } else { numbered(number, prompt, leading: leading) })
    if written.len() == 0 { asked } else {
      stack(asked, ..written.map(line => pad(left: if number == none { 0pt } else { 14pt }, answer-line(line))))
    }
  }
  let narrow = item.columns.len() == 2 and item.columns.at(0) != "answer"
  let shares = item.columns.map(name => if name == "answer" { if narrow { 1.25fr } else { 1fr } } else if narrow { 1fr } else { .62fr })
  // Prompts sit on the line their answer starts on.
  let rows = item
    .rows
    .enumerate()
    .map(((index, row)) => {
      let tall = row.enumerate().any(((column, cell)) => item.columns.at(column) == "answer" and is-lines(cell) and cell.len() > 1)
      let ruled = row.enumerate().any(((column, cell)) => item.columns.at(column) != "answer" and is-lines(cell) and cell.len() > 1)
      row.enumerate().map(((column, cell)) => {
        let name = item.columns.at(column)
        let first = numbered-rows and column == 0
        let body = styled(name, cell, number: if first { index }, ruled: ruled)
        if first and name == "answer" {
          body = grid(columns: (14pt, 1fr), align: bottom, pad(bottom: 3.5pt, number-mark(index)), body)
        }
        grid.cell(breakable: false, align: if tall { top } else { bottom }, if tall and name != "answer" { pad(top: 5pt, body) } else { body })
      })
    })
  let head = if "head" in item {
    item.head.enumerate().map(((column, cell)) => pad(
      left: if numbered-rows and column == 0 { 14pt } else { 0pt },
      condensed(size: 7.6pt, weight: weights.label, label-capitals(inline(cell, voice: "condensed"))),
    ))
  } else { () }
  block(above: 4pt, below: 8pt, inset: (left: if drills { 14pt } else { 0pt }), grid(
    columns: shares,
    column-gutter: 12pt,
    row-gutter: 2pt,
    align: bottom,
    ..head,
    ..rows.flatten(),
  ))
}

#let writing-lines(count) = stack(..range(count).map(_ => answer-line(())))

#let conversation(item) = for line in item.lines {
  block(spacing: 6pt, grid(columns: (16pt, 1fr), align: horizon, text(font: sans, stretch: 100%, weight: weights.strong, size: 7.6pt, {
    inline(line.speaker)
    [:]
  }), inline(line.text)))
}

#let instructions(nodes, notes: ()) = block(above: 6pt, below: 9pt, sticky: true, {
  set par(leading: .5em)
  for item in notes { item }
  text(style: "italic", size: 10pt, inline(nodes))
})

// EVERYTHING

#let cartoon-title(item) = block(above: 14pt, below: 7pt, sticky: true, grid(
  columns: (1fr,) * item.parts.len(),
  column-gutter: 10pt,
  ..item.parts.map(part => block(width: 100%, fill: ink, inset: (x: 6pt, y: 4.4pt), condensed(size: 9pt, weight: 300, fill: white, {
    text(stretch: 100%, weight: weights.subheading, inline(part.pular, voice: "condensed"))
    if "english" in part {
      [ (]
      inline(part.english, voice: "condensed")
      [)]
    }
  }))),
))

#let dialogue(item) = {
  let side(lines) = for line in lines { block(spacing: 5pt, condensed(size: 10.4pt, inline(line, voice: "condensed"))) }
  block(breakable: false, above: 10pt, below: 12pt, if "right" in item {
    // the picture is a third of the column, as in the 2001 book, which leaves room for the lines beside it
    grid(columns: (1fr, 33%, 1fr), column-gutter: 14pt, align: (right + horizon, center, left + horizon), side(item.lines), image(
      art-path(item.art),
      width: 100%,
    ), side(item.right))
  } else {
    grid(columns: (auto, 1fr), column-gutter: 18pt, align: horizon, image(art-path(item.art), width: 165pt), side(item.lines))
  })
}

/// Start a paragraph with a capital two lines tall.
#let drop-cap(nodes, notes: ()) = layout(size => context {
  let words = nodes.map(node => if type(node) == str { node.matches(regex("\\S+\\s*|\\s+")).map(found => found.text) } else { (node,) }).flatten()
  let letter = words.at(0).clusters().at(0)
  let words = (words.at(0).clusters().slice(1).join("", default: ""),) + words.slice(1)
  let two-lines = measure(width: 100pt, [x \ x]).height
  let leading = par.leading.to-absolute()
  // level with the top of the first line's capitals and the foot of the second line
  let capital = {
    let edges = (top-edge: "cap-height", bottom-edge: "baseline")
    let height = measure(width: 100pt, text(..edges, [H \ H])).height
    text(size: 100pt * (height / measure(text(size: 100pt, ..edges, "H")).height), ..edges, letter)
  }
  let room = size.width - measure(capital).width - 2.5pt
  let count = words.len()
  while count > 1 and measure(width: room, inline(words.slice(0, count))).height > two-lines + 1pt { count -= 1 }
  block(spacing: 0pt, grid(columns: (auto, 1fr), column-gutter: 2.5pt, capital, { for item in notes { item }; inline(words.slice(0, count)) }))
  if count < words.len() {
    v(leading, weak: true)
    block(spacing: 0pt, inline(words.slice(count)))
  }
})

/// The larger, looser type of the stories and of the reference tables' introductions.
#let story-text(body) = {
  set text(size: 11.4pt)
  set par(leading: .78em, spacing: 1.8em)
  body
}

/// The introduction to a Pular text: the sans at its regular width, which sets it apart from the text.
/// The web edition's `.book-text-opening .book-prose` in src/book/book.css is the same.
#let introduction-text(body) = {
  set text(font: sans, stretch: 100%, size: 8.6pt)
  set par(leading: .78em, spacing: 1.48em)
  body
}

/// The space between two items of a list.
#let list-gap = 6pt

#let render(item, chapter) = {
  let kind = item.type
  if kind == "heading" {
    [#heading(level: item.level, inline(item.text))#label(chapter.id + "/" + item.id)]
  } else if kind == "p" {
    if item.at("dropCap", default: false) { drop-cap(item.text) } else { par(inline(item.text)) }
  } else if kind == "list" {
    let body = list(indent: 4pt, body-indent: 6pt, spacing: list-gap, marker: square-marker, ..item.items.map(entry => inline(
      entry,
    )))
    block(
      above: if item.at("joinsPrevious", default: false) { list-gap } else { auto },
      below: if item.at("joinsNext", default: false) { list-gap } else { auto },
      body,
    )
  } else if kind == "note" { note(item, chapter) } else if kind == "examples" {
    examples(item)
  } else if kind == "table" {
    if chapter.kind == "reference" {
      block(above: 12pt, below: 16pt, breakable: is-longer-than-a-page(item), reference-table(item))
    } else { block(above: if "title" in item { 14pt } else { 10pt }, below: 12pt, breakable: item.rows.len() > 16, layout(size => data-table(
      item,
      width: table-width(item, size.width),
    ))) }
  } else if kind == "cartoon-title" {
    // a story starts on a page with room for a good part of it
    if chapter.kind == "text" { need-room(340pt) }
    cartoon-title(item)
  } else if kind == "art" {
    block(above: 7pt, below: 12pt, breakable: false, {
      art(item.art)
      if "caption" in item { condensed(size: 8.2pt, weight: weights.label, inline(item.caption, voice: "condensed")) }
    })
  } else if kind == "dialogue" { dialogue(item) } else if kind == "panels" {
    block(above: 8pt, below: 2pt, sticky: true, grid(
      columns: item.at("spans", default: (1,) * item.panels.len()).map(span => span * 1fr),
      column-gutter: 8pt,
      ..item.panels.map(lines => for line in lines {
        block(spacing: 5pt, inset: (left: if line.at("reply", default: false) { 14pt } else { 0pt }), condensed(size: 9.7pt, inline(
          line.text,
          voice: "condensed",
        )))
      }),
    ))
  } else if kind == "story" {
    story-text(par(inline(item.text)))
  } else if kind == "caption" {
    block(condensed(size: 8.6pt, weight: weights.label, inline(item.text, voice: "condensed")))
  } else if kind == "instructions" { instructions(item.text) } else if kind == "items" { items(item) } else if (
    kind == "matching"
  ) { matching(item) } else if kind == "grid" { answer-grid(item) } else if kind == "lines" {
    writing-lines(item.count)
  } else if kind == "word-bank" {
    block(above: 6pt, below: 10pt, grid(columns: (1fr,) * 7, row-gutter: 6pt, ..item.words.map(word => text(style: "italic", inline(
      word,
    )))))
  } else if kind == "conversation" { conversation(item) } else if kind == "statements" {
    for line in item.lines { block(spacing: 6.4pt, inline(line)) }
  } else if kind == "art-lines" {
    block(breakable: false, above: 8pt, below: 12pt, grid(columns: (auto, 1fr), column-gutter: 14pt, align: (
      center + horizon,
      top,
    ), image(art-path(item.art), width: calc.min(book.drawings.at(item.art).width * .1288pt, 165pt)), writing-lines(item.lines)))
  } else if kind == "columns" {
    block(breakable: false, above: 8pt, below: 12pt, grid(columns: (1fr,) * item.columns.len(), column-gutter: 18pt, ..item.columns.map(column => {
      block(below: 2pt, inline(column.prompt))
      writing-lines(column.lines)
    })))
  } else if kind == "draw-box" {
    rect(width: 100%, height: 230pt, stroke: .6pt + luma(150))
  } else if kind == "draw-panels" {
    grid(columns: (1fr,) * item.captions.len(), column-gutter: 8pt, row-gutter: 5pt, ..item.captions.map(_ => rect(
      width: 100%,
      height: 110pt,
      stroke: .6pt + luma(150),
    )), ..item.captions.map(caption => text(size: 9.4pt, { set par(leading: .45em); inline(caption) })))
  } else if kind == "vocab" or kind == "phrases" {
    let units = if kind == "vocab" { vocabulary-units(item, chapter) } else { phrase-units(item) }
    block(above: 7pt, below: 0pt, inset: (left: 24pt), for row in units { block(spacing: 0pt, set-unit(row)) })
  } else { panic("No style for " + kind) }
}

/// Something with no height that stays with what follows it.
#let anchored(body) = block(sticky: true, above: 0pt, below: 0pt, height: 0pt, body)

/// Lay blocks out in order, putting a table that sits `beside` its text in a second column. `before`
/// makes something to put ahead of the block at an index. `introducing` is for the blocks that open a
/// Pular text, whose English paragraphs are its introduction.
#let render-all(blocks, chapter, before: index => none, introducing: false) = {
  let index = 0
  let notes = ()
  while index < blocks.len() {
    before(index)
    let item = blocks.at(index)
    index += 1
    let next = if index < blocks.len() { blocks.at(index).type }
    // a drawing stays with its captions, or with the lines to write about it on
    if item.type == "art" and next in ("panels", "grid") {
      block(breakable: false, above: 7pt, below: 10pt, {
        render(item, chapter)
        render(blocks.at(index), chapter)
      })
      index += 1
      continue
    }
    if item.type in ("note", "gloss") {
      notes.push(if item.type == "note" { note(item, chapter) } else { gloss(item) })
      if index < blocks.len() { continue }
    }
    if item.at("margin", default: false) {
      notes.push(in-margin(layout(size => data-table(item, width: table-width(item, size.width)))))
      if index < blocks.len() { continue }
    }
    if "beside" in item {
      let partners = blocks.slice(index, index + item.beside)
      index += item.beside
      for partner in partners { if partner.type == "note" { notes.push(note(partner, chapter)) } }
      let text-column = for partner in partners { if partner.type != "note" { render(partner, chapter) } }
      let wide = item.at("wide", default: false)
      let pair(width) = {
        for item in notes { item }
        // white, to cover the dotted line beside the margin, but only as far down as the table goes
        let body = block(fill: if wide { white }, data-table(item, width: width))
        grid(columns: (1fr, auto), column-gutter: 18pt, text-column, body)
      }
      block(above: 10pt, below: 12pt, breakable: false, layout(size => {
        // a wide one runs into the margin, but its share is still of the text's own width
        let body = pair(table-width(item, size.width))
        if wide { marginalia.wideblock(body) } else { body }
      }))
      notes = ()
    } else if item.type == "heading" {
      // notes wait for the text under the heading
      render(item, chapter)
    } else if item.type == "story" and "dropCap" in item {
      story-text(block(above: 1.8em, below: 1.8em, drop-cap(item.text, notes: notes)))
      notes = ()
    } else if item.type in ("p", "story") and "dropCap" not in item {
      let introduces = introducing and item.type == "p"
      // a paragraph with a list of its words stays on one page, beside them
      let glossed = index > 1 and blocks.at(index - 2).type == "gloss"
      let paragraph = {
        show: body => if introduces { introduction-text(body) } else if item.type == "story" or chapter.kind == "reference" { story-text(body) } else { body }
        show: body => if glossed { block(above: 1.8em, below: 1.8em, breakable: false, body) } else { body }
        par({
          for item in notes { item }
          inline(item.text, voice: if introduces { "sans" } else { "serif" })
        })
      }
      // an introduction stays with its examples
      if next in ("list", "examples", "vocab", "phrases", "table") { block(sticky: true, paragraph) } else { paragraph }
      notes = ()
    } else {
      if notes.len() > 0 { anchored(for item in notes { item }) }
      notes = ()
      if item.type == "examples" {
        let joins-previous = index > 1 and blocks.at(index - 2).type == "examples"
        examples(item, joins-previous: joins-previous, joins-next: next == "examples")
      } else if item.type not in ("note", "gloss") and not item.at("margin", default: false) { render(item, chapter) }
    }
  }
}

/// The reference tables, each on one page with its heading and introduction, unless it is longer than
/// a page.
#let reference-tables(blocks, chapter) = {
  let starts = blocks.enumerate().filter(((_, item)) => item.type == "heading" and item.level == 3).map(((index, _)) => index)
  for (start, end) in starts.zip(starts.slice(1) + (blocks.len(),)) {
    let group = blocks.slice(start, end)
    block(above: 23pt, breakable: group.any(is-longer-than-a-page), render-all(group, chapter))
  }
}

/// Keep something on one page if it is short enough for that to be reasonable: about half a page.
#let keep-together(body) = {
  v(18pt, weak: true)
  layout(size => {
    let height = measure(width: size.width, body).height
    block(breakable: height > 420pt, spacing: 0pt, body)
  })
}

#let exercise(item, index, chapter) = {
  let letter = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".at(index)
  let notes = item.blocks.filter(part => part.type == "note").map(part => note(part, chapter))
  keep-together({
    [#heading(level: 3, [#box(width: 15pt)[#letter.]#inline(item.title)])#label(chapter.id + "/" + item.id)]
    if "instructions" in item { instructions(item.instructions, notes: notes) } else { anchored(for item in notes { item }) }
    render-all(item.blocks.filter(part => part.type != "note"), chapter)
  })
}

#let render-section(section, chapter) = {
  if section.kind != "opening" {
    if section.kind == "vocabulary" { pagebreak(weak: true) } else {
      v(24pt, weak: true)
      // these two start on a new page, as in the 2001 book; Fable's has a long note for a margin of its own
      let new-page = section.kind == "grammar" and chapter.id in ("greetings", "fable")
      need-room(if new-page { 600pt } else { 190pt })
    }
    heading(level: 2, upper(section.kind.first()) + section.kind.slice(1))
  }
  if section.kind == "vocabulary" { vocabulary-section(section.blocks, chapter) } else if section.kind == "exercises" {
    let index = 0
    for item in section.blocks {
      if item.type == "note" { anchored(note(item, chapter)) } else if item.type == "exercise" {
        exercise(item, index, chapter)
        index += 1
      } else { render(item, chapter) }
    }
  } else if chapter.kind == "reference" { reference-tables(section.blocks, chapter) } else {
    render-all(section.blocks, chapter, introducing: chapter.kind == "text" and section.kind == "opening")
  }
}

/// "In this chapter", in the margin of a chapter's first page. The note starts at the title's
/// baseline, so that the title stands on the same line as whatever the note is put beside.
#let chapter-contents(chapter) = in-margin({
  text(font: serif, stretch: 100%, size: 13pt, top-edge: "baseline")[In this chapter]
  for (index, group) in chapter.contents.enumerate() {
    // a little tighter than other margin headings, so that a story's glosses fit under the list
    ruled-title(inline(group.head), size: 7.6pt, above: if index == 0 { 14pt } else { 16pt }, below: 7.5pt)
    set par(leading: .45em)
    list(
      spacing: 4.5pt,
      body-indent: 5pt,
      marker: square-marker,
      ..group.items.map(entry => link(label(chapter.id + "/" + entry.to), inline(entry.text, voice: "condensed"))),
    )
  }
})

/// The space between a chapter's title and what follows it.
#let title-gap = 18pt

/// A chapter's number, title and translation. `measuring` leaves out the list beside them.
#let chapter-opening(chapter, measuring: false) = {
  let contents = if "contents" in chapter and chapter.contents.len() > 0 { chapter-contents(chapter) }
  if "number" in chapter {
    block(below: 10pt, {
      // margin notes can't be measured
      if not measuring { contents }
      running-label(chapter, scale: 1.35)
    })
  } else { contents }
  set par(leading: .35em)
  let title = inline(chapter.at("title", default: chapter.topic))
  [#block(below: 10pt)[#heading(level: 1, title)]#label(chapter.id)]
  if "english" in chapter {
    block(below: title-gap, text(style: "italic", size: 14pt)[(#inline(chapter.english))])
  }
}

/// Does this chapter open with cartoons, rather than with a text to read?
#let opens-with-cartoons(chapter) = chapter.kind == "competence"

/// How far cartoons may shrink to fit on their chapter's first page, as a share of the column. Any
/// smaller and their lettering would be hard to read.
#let smallest-cartoons = 85%

/// A chapter's title with its cartoons, all on one page. If they are a little too tall for it, they are
/// set narrower, together with the bars over them, by no more than it takes. If that isn't enough, as
/// with the two family trees, they keep their size and run on to a second page, as in the 2001 book.
#let cartoon-opening(chapter) = {
  let blocks = chapter.sections.filter(section => section.kind == "opening").map(section => section.blocks).flatten()
  chapter-opening(chapter)
  layout(size => {
    let title = measure(width: size.width, chapter-opening(chapter, measuring: true)).height
    let room = size.height - title - title-gap
    let drawn = render-all(blocks.filter(item => item.type != "note"), chapter)
    let fits(share) = measure(width: size.width * share, drawn).height <= room
    let share = 100%
    if not fits(share) and fits(smallest-cartoons) {
      // each measurement is slow, so there are only a few
      let (low, high) = (smallest-cartoons, share)
      for _ in range(5) {
        let middle = (low + high) / 2
        if fits(middle) { low = middle } else { high = middle }
      }
      share = low
    }
    block(width: share, spacing: 0pt, render-all(blocks, chapter))
  })
}

/// A large drawing that runs across the margin beside its column, with its caption below it in the
/// margin. `reach` is how far it goes past the column.
#let art-into-margin(item, reach) = place(top, float: true, clearance: 14pt, layout(size => {
  let drawn = book.drawings.at(item.art)
  let width = size.width + reach
  let height = width * drawn.height / drawn.width
  block(width: 100%, height: height, {
    // white, to cover the dotted line beside the margin
    place(top + left, block(width: width, fill: white, image(art-path(item.art), width: width)))
    in-margin({
      v(height + 6pt)
      condensed(size: 8.2pt, weight: weights.label, inline(item.caption, voice: "condensed"))
    })
  })
}))

/// Make each item of a list a block of its own, spaced as before.
#let split-lists(blocks) = blocks.map(item => if item.type != "list" { (item,) } else {
  item.items.enumerate().map(((index, entry)) => (
    type: "list",
    items: (entry,),
    joinsPrevious: index > 0,
    joinsNext: index < item.items.len() - 1,
  ))
}).flatten()

/// Text that runs on over pages of two columns, with the columns on its last page about as tall as each
/// other. An empty block at the foot of that page, as wide as both columns, makes them that short.
///
/// The height comes from where the first block to start on the last page does, and from measuring the
/// text from there on. Shortening the columns changes neither, so the layout settles.
#let balanced-ending(blocks, chapter, width, gutter) = {
  let starts = label(chapter.id + "/block-start")
  let end = label(chapter.id + "/text-end")
  let spacer(index) = context {
    let ends = query(end)
    if ends.len() == 0 { return }
    let last-page = ends.first().location().page()
    let first = query(starts).find(mark => mark.location().page() == last-page)
    // the first page has the title and the map to make room for
    if first == none or first.value != index or query(starts).first().location().page() == last-page { return }
    let full = page.height - page-top - page-bottom
    // what is left of a block that started on the page before
    let carried = first.location().position().y - page-top
    let rest = render-all(blocks.slice(index).filter(item => item.type != "note"), chapter)
    // text too long for its columns is measured as filling them exactly
    let fits(height) = measure(width: width, height: height, columns(2, gutter: gutter, {
      block(height: carried, spacing: 0pt)
      rest
    })).height < height
    // this block has to start in the first column still
    let (low, high) = (calc.min(carried + 70pt, full), full)
    if not fits(high) { return }
    for _ in range(12) {
      let middle = (low + high) / 2
      if fits(middle) { high = middle } else { low = middle }
    }
    // a smaller one could fit at the foot of the page before
    if full - high > 60pt {
      place(bottom, scope: "parent", float: true, clearance: 0pt, block(height: full - high))
    }
  }
  render-all(blocks, chapter, before: index => {
    [#metadata(index)#starts]
    spacer(index)
  })
  [#metadata("end")#end]
}

/// The introduction, in two columns as in the 2001 book. Its map belongs at the head of the second
/// column, so it comes after the first topic: by then it no longer fits in the first one. `width` is that
/// of the two columns together.
#let in-two-columns(chapter, width, reach) = {
  let gutter = 20pt
  set page(columns: 2)
  set columns(gutter: gutter)
  set text(hyphenate: true)
  set par(justify: true)
  place(top, scope: "parent", float: true, clearance: 16pt, block(width: 100%, chapter-opening(chapter)))
  let into-margin(item) = item.at("intoMargin", default: false)
  let blocks = chapter.sections.map(section => section.blocks).flatten()
  let running = split-lists(blocks.filter(item => not into-margin(item)))
  let second-topic = running.enumerate().filter(((_, item)) => item.type == "heading").at(1).at(0)
  render-all(running.slice(0, second-topic), chapter)
  for item in blocks.filter(into-margin) { art-into-margin(item, reach) }
  balanced-ending(running.slice(second-topic), chapter, width, gutter)
}
