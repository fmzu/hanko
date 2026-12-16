import { expect, test } from "bun:test"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readLockText } from "#/lock/read-lock-text"

test("中身をそのまま読み、無ければ null", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")

  expect(await readLockText(path)).toBeNull()

  await writeFile(path, "中身")

  expect(await readLockText(path)).toBe("中身")
})
