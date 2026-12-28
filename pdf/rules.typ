// The lines in a table, which follow the 2001 book. content/README.md describes a table's `rules`,
// and src/book/cellEdges.ts does the same for the web edition.

#import "text.typ": *

/// How each kind of line is drawn. A double line is two of these, on either side of a gap.
#let rule-strokes = (
  hairline: .5pt + luma(42%),
  dashed: (paint: luma(42%), thickness: .5pt, dash: (1.8pt, 1.5pt)),
  heavy: 1.2pt + ink,
  double: .5pt + ink,
  "none": none,
)

/// The distance between the two lines of a double line.
#let double-gap = 1.7pt

/// How a line is drawn, going by how many columns or rows come before it.
#let rule-at(lines, line) = {
  for (rule, places) in lines { if line in places { return rule } }
  "hairline"
}

/// A table with the printed book's lines. Each cell is a dictionary with a `body` and whatever
/// `table.cell` takes, plus `heading: true` for a column's heading and `ruled-right: true` for a cell
/// that keeps the line to its right where the rules leave it out. The first `header` rows are
/// repeated on every page the table runs on to. With a `width`, the columns share out whatever room is
/// left over, each in proportion to what it holds, or wrap if there is none; that needs `context`.
#let ruled-table(rules: (:), columns: (), header: 0, width: none, rows, ..args) = {
  let ruled = rules != "none"
  let (across, down) = if ruled { (rules.at("rows", default: (:)), rules.at("columns", default: (:))) } else { ((:), (:)) }
  let stroke(lines, line) = if ruled { rule-strokes.at(rule-at(lines, line)) }
  // a double line is a narrow gap with a line on each side, so a cell that spans it closes it up
  let gaps(lines, count) = range(1, count).map(line => if ruled and rule-at(lines, line) == "double" { double-gap } else { 0pt })
  // how many rows down each column is taken, by cells that started above
  let filled = (0,) * columns.len()
  let cells = ()
  // how wide each column's own cells are, and the cells that span several columns
  let natural = (0pt,) * columns.len()
  let spanning = ()
  // how many of the cells are in the header
  let heading-cells = 0
  for (row, entries) in rows.enumerate() {
    let column = 0
    for (body, ..options) in entries {
      let heading = options.remove("heading", default: false)
      let ruled-right = options.remove("ruled-right", default: false)
      while filled.at(column) > row { column += 1 }
      let (start, below) = (column, row + options.at("rowspan", default: 1))
      while column < start + options.at("colspan", default: 1) {
        filled.at(column) = below
        column += 1
      }
      if width != none {
        let need = measure(pad(..options.at("inset", default: 0pt), body)).width
        // one across the whole table wraps to fit it instead
        if column == start + 1 { natural.at(start) = calc.max(natural.at(start), need) } else if column - start < columns.len() {
          spanning.push((start: start, end: column, need: need))
        }
      }
      let right = stroke(down, column)
      cells.push(table.cell(
        ..options,
        stroke: (
          left: stroke(down, start),
          // columns without a line between them still have separate headings
          right: if ruled and (heading or ruled-right) and right == none { rule-strokes.hairline } else { right },
          top: stroke(across, row),
          bottom: stroke(across, below),
        ),
        body,
      ))
    }
    if row < header { heading-cells = cells.len() }
  }
  let column-gaps = gaps(down, columns.len())
  let columns = if width == none { columns } else {
    // a cell over several columns may need more than they do
    for (start, end, need) in spanning {
      let held = natural.slice(start, end).sum()
      if need > held { for column in range(start, end) { natural.at(column) += (need - held) / (end - start) } }
    }
    let share = (width - column-gaps.sum(default: 0pt)) / natural.sum()
    if share < 1 { columns } else { natural.map(column => column * share) }
  }
  table(
    columns: columns,
    column-gutter: column-gaps,
    row-gutter: gaps(across, rows.len()),
    stroke: none,
    ..args,
    ..if header > 0 { (table.header(..cells.slice(0, heading-cells)),) },
    ..cells.slice(heading-cells),
  )
}
