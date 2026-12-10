import { expect, test } from "bun:test"
import { shouldOpenFile } from "@/diff/should-open-file"
import type { DiffFile } from "@/diff/types"

const file: DiffFile = {
  oldPath: "src/app.ts",
  newPath: "src/app.ts",
  modeChange: null,
  binary: false,
  hunks: [],
  additions: 3,
  deletions: 1,
}

test("小さいファイルが少しだけ変わったなら開く", () => {
  expect(shouldOpenFile(file, 1, {})).toBe(true)
})

test("変わったファイルが 10 個を超えたら、たたむ", () => {
  expect(shouldOpenFile(file, 10, {})).toBe(true)
  expect(shouldOpenFile(file, 11, {})).toBe(false)
})

test("変わった行が 400 を超えるファイルは、たたむ", () => {
  expect(shouldOpenFile({ ...file, additions: 400, deletions: 0 }, 1, {})).toBe(true)
  expect(shouldOpenFile({ ...file, additions: 300, deletions: 101 }, 1, {})).toBe(false)
})

test("lock ファイルは、消したファイルでも、たたむ", () => {
  expect(shouldOpenFile({ ...file, oldPath: "bun.lock", newPath: "bun.lock" }, 1, {})).toBe(false)
  expect(shouldOpenFile({ ...file, oldPath: "yarn.lock", newPath: null }, 1, {})).toBe(false)
})
