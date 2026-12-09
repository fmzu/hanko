import { expect, test } from "bun:test"
import { toFileTitle } from "@/diff/to-file-title"

const base = { modeChange: null, binary: false, hunks: [], additions: 0, deletions: 0 }

test("足した・消した・名前が変わったファイルはそう添える", () => {
  expect(toFileTitle({ ...base, oldPath: null, newPath: "a.ts" })).toBe("a.ts（新しいファイル）")
  expect(toFileTitle({ ...base, oldPath: "a.ts", newPath: null })).toBe("a.ts（消したファイル）")
  expect(toFileTitle({ ...base, oldPath: "a.ts", newPath: "b.ts" })).toBe("a.ts → b.ts")
  expect(toFileTitle({ ...base, oldPath: "a.ts", newPath: "a.ts" })).toBe("a.ts")
})
