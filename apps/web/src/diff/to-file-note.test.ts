import { expect, test } from "bun:test"
import { toFileNote } from "@/diff/to-file-note"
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

test("ふつうのファイルには理由を付けない", () => {
  expect(toFileNote(file, {})).toBeNull()
})

test("lock ファイルと、変わった行が多いファイルに理由を付ける", () => {
  expect(toFileNote({ ...file, newPath: "bun.lock" }, {})).toBe("自動で作られるファイル")
  expect(toFileNote({ ...file, additions: 401, deletions: 0 }, {})).toBe("変更が多いファイル")
})

test(".gitattributes の指定は、lock ファイルの名前より先に見る", () => {
  expect(toFileNote(file, { "src/app.ts": true })).toBe("自動で作られるファイル")
  expect(toFileNote({ ...file, newPath: "bun.lock" }, { "bun.lock": false })).toBeNull()
})
