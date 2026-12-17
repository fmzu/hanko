import { expect, test } from "bun:test"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readProcessLockHolder } from "#/lock/read-process-lock-holder"

const holder = { pid: 1, hostname: "h", purpose: "patrol", startedAt: "t" } as const

test("書かれた持ち主の情報を読む", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-test-")), "merge.lock")

  await writeFile(path, JSON.stringify(holder))

  expect(await readProcessLockHolder(path)).toEqual(holder)
})

test("ファイルが無い・空・壊れている・形が違うときは null", async () => {
  const folder = await mkdtemp(join(tmpdir(), "hanko-test-"))
  const empty = join(folder, "empty")
  const broken = join(folder, "broken")
  const wrong = join(folder, "wrong")

  await writeFile(empty, "")
  await writeFile(broken, "{")
  await writeFile(wrong, JSON.stringify({ ...holder, purpose: "x" }))

  expect(await readProcessLockHolder(join(folder, "none"))).toBeNull()
  expect(await readProcessLockHolder(empty)).toBeNull()
  expect(await readProcessLockHolder(broken)).toBeNull()
  expect(await readProcessLockHolder(wrong)).toBeNull()
})
