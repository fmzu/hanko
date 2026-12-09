import { expect, test } from "bun:test"
import { parseHunkHeader } from "@/diff/parse-hunk-header"

test("前と後の最初の行番号を読む。行数が省かれていても読む", () => {
  expect(parseHunkHeader("@@ -12,3 +14,5 @@ main")).toEqual({ oldStart: 12, newStart: 14 })
  expect(parseHunkHeader("@@ -0,0 +1 @@")).toEqual({ oldStart: 0, newStart: 1 })
  expect(parseHunkHeader(" ふつうの行")).toBeNull()
})
