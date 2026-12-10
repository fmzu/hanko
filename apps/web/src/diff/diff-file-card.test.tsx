import { expect, test } from "bun:test"
import { fireEvent, render } from "@testing-library/react"
import { DiffFileCard } from "@/diff/diff-file-card"
import type { DiffFile } from "@/diff/types"

const file: DiffFile = {
  oldPath: "a.txt",
  newPath: "a.txt",
  modeChange: null,
  binary: false,
  hunks: [
    {
      header: "@@ -1 +1,2 @@",
      lines: [{ kind: "add", oldNumber: null, newNumber: 2, text: "足した行" }],
    },
  ],
  additions: 1,
  deletions: 0,
}

test("最初は開いていて、見出しを押すとたたむ", () => {
  const screen = render(<DiffFileCard file={file} defaultOpen={true} note={null} />)

  expect(screen.getByText("足した行")).toBeTruthy()

  fireEvent.click(screen.getByRole("button", { name: /a\.txt/ }))

  expect(screen.queryByText("足した行")).toBeNull()
})

test("バイナリのファイルは中身を出さないと書く", () => {
  const screen = render(
    <DiffFileCard file={{ ...file, binary: true, hunks: [] }} defaultOpen={true} note={null} />,
  )

  expect(screen.getByText("バイナリのファイルなので中身は出さない")).toBeTruthy()
  expect(screen.queryByRole("table")).toBeNull()
})
