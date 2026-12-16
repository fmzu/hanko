import { expect, test } from "bun:test"
import { hostname } from "node:os"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { releaseProcessLock } from "#/lock/release-process-lock"

const makeLockFile = async (pid: number) => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")
  const holder = {
    pid,
    hostname: hostname(),
    purpose: "merge",
    startedAt: new Date().toISOString(),
  }

  await writeFile(path, JSON.stringify(holder))

  return path
}

test("自分の鍵なら消す", async () => {
  const path = await makeLockFile(process.pid)

  await releaseProcessLock(path, 0)

  expect(await Bun.file(path).exists()).toBe(false)
})

test("ほかのプロセスの鍵は消さない", async () => {
  const path = await makeLockFile(process.pid + 1)

  await releaseProcessLock(path, 0)

  expect(await Bun.file(path).exists()).toBe(true)
})
