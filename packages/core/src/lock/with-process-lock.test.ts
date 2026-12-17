import { join } from "node:path"
import { hostname } from "node:os"
import { expect, test } from "bun:test"
import { access } from "node:fs/promises"
import { getProcessLockPath } from "#/lock/get-process-lock-path"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { withProcessLock } from "#/lock/with-process-lock"
import { findDeadPid } from "#/test/find-dead-pid"
import { makeTempRepo } from "#/test/make-temp-repo"
import { writeProcessLockFile } from "#/test/write-process-lock-file"

const started = "2026-12-16T00:00:00.000Z"

/** テスト用に、ファイルがあるか */
async function exists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  )
}

test("鍵を持って task を流し、終わったら鍵を消す。task が投げても消す", async () => {
  const cwd = await makeTempRepo()
  const path = await getProcessLockPath(cwd)
  const props = { cwd, purpose: "merge", wait: false, onWait: () => {} } as const

  if (path instanceof Error) {
    throw path
  }

  expect(await withProcessLock(props, async () => exists(path))).toBe(true)
  expect(await exists(path)).toBe(false)

  await expect(
    withProcessLock(props, async () => {
      throw new Error("失敗")
    }),
  ).rejects.toThrow("失敗")
  expect(await exists(path)).toBe(false)
})

test("待たない指定で、ほかが持っていれば task を流さず Error（理由は持ち主の目的）", async () => {
  const cwd = await makeTempRepo()
  const path = await writeProcessLockFile(cwd, {
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
    startedAt: started,
  })
  const ran: Array<string> = []
  const result = await withProcessLock(
    { cwd, purpose: "patrol", wait: false, onWait: () => {} },
    async () => ran.push("流した"),
  )

  expect(result).toBeInstanceOf(ProcessLockBusyError)
  expect(String(result)).toContain("ほかでマージ中")
  expect(ran).toEqual([])
  expect(await exists(path)).toBe(true)
})

test("待つ指定なら、待ち始めに1回だけ知らせ、鍵が空いたら流す", async () => {
  const cwd = await makeTempRepo()
  const dead = await findDeadPid()
  const path = await writeProcessLockFile(cwd, {
    pid: process.pid,
    hostname: `${hostname()}-other`,
    purpose: "patrol",
    startedAt: started,
  })
  const told: Array<number | null> = []
  const waiting = withProcessLock(
    { cwd, purpose: "merge", wait: true, onWait: (holder) => told.push(holder?.pid ?? null) },
    async () => "流した",
  )

  await Bun.sleep(2300)
  await Bun.write(
    path,
    JSON.stringify({ pid: dead, hostname: hostname(), purpose: "patrol", startedAt: started }),
  )

  expect(await waiting).toBe("流した")
  expect(told).toEqual([process.pid])
})

test("別のプロセスが鍵を持っている間は、待ってから流す", async () => {
  const cwd = await makeTempRepo()
  const script = `
    import { withProcessLock } from ${JSON.stringify(join(import.meta.dir, "with-process-lock.ts"))}
    await withProcessLock({ cwd: ${JSON.stringify(cwd)}, purpose: "patrol", wait: false, onWait: () => {} }, async () => {
      console.log("持った")
      await Bun.sleep(1500)
    })
  `
  const child = Bun.spawn([process.execPath, "-e", script], {
    stdout: "pipe",
    cwd: import.meta.dir,
  })
  const reader = child.stdout.getReader()

  await reader.read()

  const told: Array<string | null> = []
  const result = await withProcessLock(
    { cwd, purpose: "merge", wait: true, onWait: (holder) => told.push(holder?.purpose ?? null) },
    async () => "流した",
  )

  expect(told).toEqual(["patrol"])
  expect(result).toBe("流した")
  await child.exited
})
