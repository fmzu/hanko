import { expect, test } from "bun:test"
import { readDiffPath } from "@/diff/read-diff-path"

test("a/・b/ を外し、/dev/null は null", () => {
  expect(readDiffPath("--- a/src/x.ts")).toBe("src/x.ts")
  expect(readDiffPath("+++ b/src/x.ts")).toBe("src/x.ts")
  expect(readDiffPath("--- /dev/null")).toBeNull()
  expect(readDiffPath('+++ "b/\\346\\227\\245.txt"')).toBe("日.txt")
})
