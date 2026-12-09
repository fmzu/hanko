import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { DiffLineCount } from "@/diff/diff-line-count"

test("足した・消した数に色を付け、0 は灰色にする", () => {
  const screen = render(<DiffLineCount additions={3} deletions={0} />)

  expect(screen.getByText("+3").className).toContain("text-green-700")
  expect(screen.getByText("-0").className).toContain("text-muted-foreground")
})
