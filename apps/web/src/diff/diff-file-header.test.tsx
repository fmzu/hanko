import { expect, test } from "bun:test"
import { fireEvent, render } from "@testing-library/react"
import { DiffFileHeader } from "@/diff/diff-file-header"

const file = {
  oldPath: "run.sh",
  newPath: "run.sh",
  modeChange: { old: "100644", new: "100755" },
  binary: false,
  hunks: [],
  additions: 2,
  deletions: 1,
}

test("パス・足した・消した行の数・モードの変更を出し、押すと知らせる", () => {
  const toggled: Array<boolean> = []
  const screen = render(
    <DiffFileHeader file={file} open={true} onToggle={() => toggled.push(true)} note={null} />,
  )
  const button = screen.getByRole("button", { name: /run\.sh/ })

  expect(button.textContent).toContain("+2")
  expect(button.textContent).toContain("-1")
  expect(button.textContent).toContain("モード 100644 → 100755")
  expect(button.getAttribute("aria-expanded")).toBe("true")
  fireEvent.click(button)
  expect(toggled).toEqual([true])
})
