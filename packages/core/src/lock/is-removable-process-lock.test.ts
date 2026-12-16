import { expect, test } from "bun:test"
import { hostname, tmpdir } from "node:os"
import { mkdtemp, utimes, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { isRemovableProcessLock } from "#/lock/is-removable-process-lock"
import { findDeadPid } from "#/test/find-dead-pid"

const started = "2026-12-16T00:00:00.000Z"

test("持ち主が読めれば、同じ PC で居なくなったときだけ消してよい", async () => {
  const dead = {
    pid: await findDeadPid(),
    hostname: hostname(),
    purpose: "merge",
    startedAt: started,
  } as const
  const alive = { ...dead, pid: process.pid }

  expect(await isRemovableProcessLock("/nowhere", dead)).toBe(true)
  expect(await isRemovableProcessLock("/nowhere", alive)).toBe(false)
})

test("持ち主が読めなければ、時間がたったファイルだけ消してよい", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")

  await writeFile(path, "")

  expect(await isRemovableProcessLock(path, null)).toBe(false)

  const old = new Date(Date.now() - 60_000)

  await utimes(path, old, old)

  expect(await isRemovableProcessLock(path, null)).toBe(true)
})
