import { expect, test } from "bun:test"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { isAbandonedLockFile } from "#/lock/is-abandoned-lock-file"

test("作ってから10秒より前なら捨てられたとみなさず、過ぎていればみなす", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")

  await writeFile(path, "")

  expect(await isAbandonedLockFile(path, Date.now())).toBe(false)
  expect(await isAbandonedLockFile(path, Date.now() + 11_000)).toBe(true)
})

test("ファイルが無ければ false", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")

  expect(await isAbandonedLockFile(path, Date.now())).toBe(false)
})
