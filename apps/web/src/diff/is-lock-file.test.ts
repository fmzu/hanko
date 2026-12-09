import { expect, test } from "bun:test"
import { isLockFile } from "@/diff/is-lock-file"

test("lock ファイルの名前なら、フォルダの中でも true", () => {
  expect(isLockFile("bun.lock")).toBe(true)
  expect(isLockFile("apps/web/package-lock.json")).toBe(true)
})

test("名前の一部が同じだけのファイルは false", () => {
  expect(isLockFile("docs/bun.lock.md")).toBe(false)
  expect(isLockFile("src/lock.ts")).toBe(false)
})
