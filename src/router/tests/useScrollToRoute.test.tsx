import { act, cleanup, render } from "@testing-library/react"
import { useRef } from "react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { routeStore } from "../routeStore"
import { useScrollToRoute } from "../useScrollToRoute"

describe("arriving at an address with a hash", () => {
  // jsdom doesn't scroll
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })
  afterEach(cleanup)

  it("marks a row, so the reader can pick it out", () => {
    const { getByText } = render(<Page />)
    act(() => routeStore.go("/food#at-0-1"))
    expect(getByText("A row")).toHaveAttribute("data-arrived")
  })

  it("leaves a heading unmarked", () => {
    const { getByText } = render(<Page />)
    act(() => routeStore.go("/food#the-stative"))
    expect(getByText("A heading")).not.toHaveAttribute("data-arrived")
  })
})

/** A page with something of each kind to arrive at. */
function Page(
  /** No external configuration. */
  _props: Record<string, never>,
) {
  const scroller = useRef<HTMLDivElement>(null)
  useScrollToRoute(scroller)
  return (
    <div ref={scroller}>
      <h3 id="food/the-stative">A heading</h3>
      <p id="food/at-0-1">A row</p>
    </div>
  )
}
