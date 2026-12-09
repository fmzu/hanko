import { expect, test } from "bun:test"
import { readFilePaths } from "@/diff/read-file-paths"

test("--- と +++ の行があればそこから読む", () => {
  expect(readFilePaths(["diff --git a/x b/x", "--- /dev/null", "+++ b/x"])).toEqual({
    oldPath: null,
    newPath: "x",
  })
})

test("無ければ diff --git の行から読み、足した・消したファイルの側は null", () => {
  expect(readFilePaths(["diff --git a/x.png b/x.png", "new file mode 100644"])).toEqual({
    oldPath: null,
    newPath: "x.png",
  })
  expect(readFilePaths(["diff --git a/x.png b/x.png", "index 1..2"])).toEqual({
    oldPath: "x.png",
    newPath: "x.png",
  })
})
