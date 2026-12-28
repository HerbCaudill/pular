import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { InlineText } from "../InlineText"

describe("InlineText", () => {
  it("lets the reader write to an email address", () => {
    render(<InlineText source="Write to <email>someone@example.com</email>." />)

    const link = screen.getByRole("link", { name: "someone@example.com" })
    expect(link).toHaveAttribute("href", "mailto:someone@example.com")
  })
})
