import { expect, test } from "bun:test"
import { fireEvent, render } from "@testing-library/react"
import { DiffView } from "@/diff/diff-view"

const diff = [
  "diff --git a/src/app.ts b/src/app.ts",
  "--- a/src/app.ts",
  "+++ b/src/app.ts",
  "@@ -1,2 +1,2 @@",
  " const a = 1",
  "-const b = 2",
  "+const b = 3",
  "diff --git a/new.txt b/new.txt",
  "new file mode 100644",
  "--- /dev/null",
  "+++ b/new.txt",
  "@@ -0,0 +1 @@",
  "+hello",
].join("\n")

test("ファイルごとに見出しと足した・消した数を出し、行を色分けする", () => {
  const screen = render(<DiffView diff={diff} />)

  expect(screen.getByText("2 ファイル・", { exact: false })).toBeTruthy()
  expect(screen.getByText("src/app.ts")).toBeTruthy()
  expect(screen.getByText("new.txt（新しいファイル）")).toBeTruthy()
  expect(screen.getByText("const b = 3").closest("tr")?.className).toContain("bg-green-50")
  expect(screen.getByText("const b = 2").closest("tr")?.className).toContain("bg-red-50")
})

test("見出しを押すとたたむ", () => {
  const screen = render(<DiffView diff={diff} />)

  fireEvent.click(screen.getByRole("button", { name: /new\.txt/ }))

  expect(screen.queryByText("hello")).toBeNull()
  expect(screen.getByText("const b = 3")).toBeTruthy()
})

test("差分が空なら、そう出す", () => {
  const screen = render(<DiffView diff="" />)

  expect(screen.getByText("変わったところは無い")).toBeTruthy()
})
