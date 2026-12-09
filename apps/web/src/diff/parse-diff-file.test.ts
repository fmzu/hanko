import { expect, test } from "bun:test"
import { parseDiffFile } from "@/diff/parse-diff-file"

test("消したファイルは後のパスが null", () => {
  const file = parseDiffFile([
    "diff --git a/old.txt b/old.txt",
    "deleted file mode 100644",
    "--- a/old.txt",
    "+++ /dev/null",
    "@@ -1,2 +0,0 @@",
    "-a",
    "-b",
  ])

  expect(file).toMatchObject({
    oldPath: "old.txt",
    newPath: null,
    additions: 0,
    deletions: 2,
    binary: false,
  })
})
