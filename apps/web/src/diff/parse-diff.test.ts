import { expect, test } from "bun:test"
import { parseDiff } from "@/diff/parse-diff"

const changed = [
  "diff --git a/src/app.ts b/src/app.ts",
  "index 1111111..2222222 100644",
  "--- a/src/app.ts",
  "+++ b/src/app.ts",
  "@@ -1,3 +1,3 @@ function main",
  " const a = 1",
  "-const b = 2",
  "+const b = 3",
  " const c = 4",
  "@@ -10,2 +10,3 @@",
  " x",
  "+y",
  " z",
].join("\n")

const added = [
  "diff --git a/new.txt b/new.txt",
  "new file mode 100644",
  "index 0000000..c1b0730",
  "--- /dev/null",
  "+++ b/new.txt",
  "@@ -0,0 +1 @@",
  "+x",
  "\\ No newline at end of file",
].join("\n")

test("ファイル・まとまりごとに分け、行番号と足した・消した数を付ける", () => {
  const files = parseDiff(`${changed}\n`)

  expect(files).toHaveLength(1)
  expect(files[0]).toMatchObject({
    oldPath: "src/app.ts",
    newPath: "src/app.ts",
    additions: 2,
    deletions: 1,
  })
  expect(files[0]?.hunks.map((hunk) => hunk.header)).toEqual([
    "@@ -1,3 +1,3 @@ function main",
    "@@ -10,2 +10,3 @@",
  ])
  expect(files[0]?.hunks[0]?.lines).toEqual([
    { kind: "context", text: "const a = 1", oldNumber: 1, newNumber: 1 },
    { kind: "remove", text: "const b = 2", oldNumber: 2, newNumber: null },
    { kind: "add", text: "const b = 3", oldNumber: null, newNumber: 2 },
    { kind: "context", text: "const c = 4", oldNumber: 3, newNumber: 3 },
  ])
  expect(files[0]?.hunks[1]?.lines.map((line) => [line.oldNumber, line.newNumber])).toEqual([
    [10, 10],
    [null, 11],
    [11, 12],
  ])
})

test("足したファイルは前のパスが null。改行が無い注記は数えない", () => {
  const files = parseDiff(`${changed}\n${added}\n`)

  expect(files).toHaveLength(2)
  expect(files[1]).toMatchObject({ oldPath: null, newPath: "new.txt", additions: 1, deletions: 0 })
  expect(files[1]?.hunks[0]?.lines.at(-1)?.kind).toBe("note")
})

test("中身の出ないバイナリは、git の見出しからパスを読む", () => {
  const files = parseDiff(
    [
      "diff --git a/logo.png b/logo.png",
      "deleted file mode 100644",
      "index 1..0",
      "Binary files a/logo.png and /dev/null differ",
    ].join("\n"),
  )

  expect(files[0]).toMatchObject({ oldPath: "logo.png", newPath: null, binary: true, hunks: [] })
})

test("日本語の名前のバイナリは、引用符で囲まれた見出しからパスを読む", () => {
  const files = parseDiff(
    [
      'diff --git "a/\\346\\227\\245.png" "b/\\346\\227\\245.png"',
      "index 1..2 100644",
      'Binary files "a/\\346\\227\\245.png" and "b/\\346\\227\\245.png" differ',
    ].join("\n"),
  )

  expect(files[0]).toMatchObject({ oldPath: "日.png", newPath: "日.png", binary: true })
})

test("モードだけ変えたファイルは、前と後のモードを持つ", () => {
  const files = parseDiff(
    ["diff --git a/run.sh b/run.sh", "old mode 100644", "new mode 100755"].join("\n"),
  )

  expect(files[0]).toMatchObject({
    oldPath: "run.sh",
    newPath: "run.sh",
    modeChange: { old: "100644", new: "100755" },
    additions: 0,
    deletions: 0,
  })
})

test("空の差分はファイル無し", () => {
  expect(parseDiff("")).toEqual([])
})
