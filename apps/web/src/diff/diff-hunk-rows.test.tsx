import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { DiffHunkRows } from "@/diff/diff-hunk-rows"

test("@@ の見出しの行のあとに、行を順に出す", () => {
  const hunk = {
    header: "@@ -1 +1 @@",
    lines: [
      { kind: "remove" as const, text: "old", oldNumber: 1, newNumber: null },
      { kind: "add" as const, text: "new", oldNumber: null, newNumber: 1 },
    ],
  }
  const screen = render(
    <table>
      <DiffHunkRows hunk={hunk} />
    </table>,
  )
  const rows = screen.container.querySelectorAll("tr")

  expect(rows).toHaveLength(3)
  expect(rows[0]?.textContent).toBe("@@ -1 +1 @@")
  expect(rows[2]?.textContent).toContain("new")
})
