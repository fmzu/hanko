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
  const screen = render(<DiffView diff={diff} generated={{}} heading={<h3>変わったファイル</h3>} />)

  expect(screen.getByText("2 ファイル・", { exact: false })).toBeTruthy()
  expect(screen.getByText("src/app.ts")).toBeTruthy()
  expect(screen.getByText("new.txt（新しいファイル）")).toBeTruthy()
  expect(screen.getByText("const b = 3").closest("tr")?.className).toContain("bg-green-50")
  expect(screen.getByText("const b = 2").closest("tr")?.className).toContain("bg-red-50")
})

test("見出しを押すとたたむ", () => {
  const screen = render(<DiffView diff={diff} generated={{}} heading={<h3>変わったファイル</h3>} />)

  fireEvent.click(screen.getByRole("button", { name: /new\.txt/ }))

  expect(screen.queryByText("hello")).toBeNull()
  expect(screen.getByText("const b = 3")).toBeTruthy()
})

test("差分が空なら、そう出す", () => {
  const screen = render(<DiffView diff="" generated={{}} heading={<h3>変わったファイル</h3>} />)

  expect(screen.getByText("変わったところは無い")).toBeTruthy()
})

test("変わったファイルが多いときは、最初はたたんでおく", () => {
  const many = Array.from({ length: 11 }, (_, index) =>
    [
      `diff --git a/f${index}.txt b/f${index}.txt`,
      `--- a/f${index}.txt`,
      `+++ b/f${index}.txt`,
      "@@ -1 +1 @@",
      `-古い${index}`,
      `+新しい${index}`,
    ].join("\n"),
  ).join("\n")
  const screen = render(<DiffView diff={many} generated={{}} heading={<h3>変わったファイル</h3>} />)

  expect(screen.getByText("f0.txt")).toBeTruthy()
  expect(screen.queryByText("新しい0")).toBeNull()
})

test("lock ファイルは最初はたたみ、全部開く・全部たたむで、そろえて開け閉めする", () => {
  const withLock = [
    diff,
    "diff --git a/bun.lock b/bun.lock",
    "--- a/bun.lock",
    "+++ b/bun.lock",
    "@@ -1 +1 @@",
    "-古い lock",
    "+新しい lock",
  ].join("\n")
  const screen = render(
    <DiffView diff={withLock} generated={{}} heading={<h3>変わったファイル</h3>} />,
  )

  expect(screen.queryByText("新しい lock")).toBeNull()
  expect(screen.getByText("const b = 3")).toBeTruthy()

  fireEvent.click(screen.getByRole("button", { name: "全部開く" }))
  expect(screen.getByText("新しい lock")).toBeTruthy()

  fireEvent.click(screen.getByRole("button", { name: "全部たたむ" }))
  expect(screen.queryByText("新しい lock")).toBeNull()
  expect(screen.queryByText("const b = 3")).toBeNull()
})

test("たたんだ lock ファイルの見出しに、たたんだ理由を出す", () => {
  const lockOnly = [
    "diff --git a/bun.lock b/bun.lock",
    "--- a/bun.lock",
    "+++ b/bun.lock",
    "@@ -1 +1 @@",
    "-古い",
    "+新しい",
  ].join("\n")
  const screen = render(
    <DiffView diff={lockOnly} generated={{}} heading={<h3>変わったファイル</h3>} />,
  )

  expect(screen.getByText("自動で作られるファイル")).toBeTruthy()
})

test(".gitattributes で自動で作られると書かれたファイルは、最初はたたむ", () => {
  const screen = render(
    <DiffView diff={diff} generated={{ "src/app.ts": true }} heading={<h3>変わったファイル</h3>} />,
  )

  expect(screen.queryByText("const b = 3")).toBeNull()
  expect(screen.getByText("自動で作られるファイル")).toBeTruthy()
})
