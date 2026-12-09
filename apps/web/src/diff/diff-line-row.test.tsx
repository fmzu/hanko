import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { DiffLineRow } from "@/diff/diff-line-row"

test("前・後の行番号、印、本文を並べる", () => {
  const screen = render(
    <table>
      <tbody>
        <DiffLineRow line={{ kind: "add", oldNumber: null, newNumber: 3, text: "足した" }} />
      </tbody>
    </table>,
  )
  const cells = screen.getAllByRole("cell").map((cell) => cell.textContent)

  expect(cells).toEqual(["", "3", "+足した"])
})
