import { hostname } from "node:os"
import { expect, test } from "bun:test"
import { mkdir, readFile, utimes, writeFile } from "node:fs/promises"
import { dirname } from "node:path"
import { getProcessLockPath } from "#/lock/get-process-lock-path"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { takeProcessLock } from "#/lock/take-process-lock"
import { findDeadPid } from "#/test/find-dead-pid"
import { makeTempRepo } from "#/test/make-temp-repo"
import { writeProcessLockFile } from "#/test/write-process-lock-file"

const started = "2026-12-16T00:00:00.000Z"

test("取れたら、pid・ホスト名・理由・時刻を書く。2回目は取れない", async () => {
  const cwd = await makeTempRepo()
  const path = await getProcessLockPath(cwd)

  if (path instanceof Error) {
    throw path
  }

  expect(await takeProcessLock({ path, purpose: "merge" })).toBe(true)
  expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
  })

  const second = await takeProcessLock({ path, purpose: "patrol" })

  expect(second).toBeInstanceOf(ProcessLockBusyError)
  expect(second instanceof ProcessLockBusyError ? second.holder?.purpose : null).toBe("merge")
})

test("同じ PC で持ち主が死んだ古い鍵は消して取り直す", async () => {
  const cwd = await makeTempRepo()
  const path = await writeProcessLockFile(cwd, {
    pid: await findDeadPid(),
    hostname: hostname(),
    purpose: "merge",
    startedAt: started,
  })

  expect(await takeProcessLock({ path, purpose: "patrol" })).toBe(true)
  expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({
    pid: process.pid,
    purpose: "patrol",
  })
})

test("別の PC の鍵は、pid が居なくても消さない", async () => {
  const cwd = await makeTempRepo()
  const path = await writeProcessLockFile(cwd, {
    pid: await findDeadPid(),
    hostname: `${hostname()}-other`,
    purpose: "merge",
    startedAt: started,
  })

  expect(await takeProcessLock({ path, purpose: "patrol" })).toBeInstanceOf(ProcessLockBusyError)
  expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({ purpose: "merge" })
})

test("中身の無い鍵は、作られてすぐなら取れず、時間がたっていれば消して取り直す", async () => {
  const cwd = await makeTempRepo()
  const path = await getProcessLockPath(cwd)

  if (path instanceof Error) {
    throw path
  }

  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, "")

  expect(await takeProcessLock({ path, purpose: "merge" })).toBeInstanceOf(ProcessLockBusyError)

  const old = new Date(Date.now() - 60_000)

  await utimes(path, old, old)

  expect(await takeProcessLock({ path, purpose: "merge" })).toBe(true)
})

test("古い鍵を同時に取り直しに来ても、取れるのは1つだけ", async () => {
  const cwd = await makeTempRepo()
  const dead = {
    pid: await findDeadPid(),
    hostname: hostname(),
    purpose: "merge",
    startedAt: started,
  } as const
  const path = await writeProcessLockFile(cwd, dead)
  const results = await Promise.all(
    Array.from({ length: 8 }, () => takeProcessLock({ path, purpose: "patrol" })),
  )

  expect(results.filter((result) => result === true)).toHaveLength(1)
})
