import { rm } from "node:fs/promises"
import { hostname } from "node:os"
import { expect, test } from "bun:test"
import type { RepoLocks } from "#/lock/types"
import { withRepoLock } from "#/lock/with-repo-lock"
import { serveRepo } from "#/serve/serve-repo"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { writeProcessLockFile } from "#/test/write-process-lock-file"

test("同じリポジトリの処理が終わるのを待ってから見回る", async () => {
  const repo = await makeMergeRepo({ testScript: "process.exit(0)", mainFiles: {}, branches: {} })
  const locks: RepoLocks = new Map()
  const order: Array<string> = []
  const busy = withRepoLock({ locks, repo: repo.cwd }, async () => {
    await Bun.sleep(50)
    order.push("merge")
  })
  const served = await serveRepo({ locks, repo: repo.cwd })

  order.push("serve")
  await busy

  expect(served).toMatchObject({ warnings: [], prs: [] })
  expect(order).toEqual(["merge", "serve"])
})

test("別のプロセスがマージの鍵を持っていれば、待たずにその回は見回らない", async () => {
  const repo = await makeMergeRepo({ testScript: "process.exit(0)", mainFiles: {}, branches: {} })
  const path = await writeProcessLockFile(repo.cwd, {
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
    startedAt: "2026-12-16T00:00:00.000Z",
  })
  const served = await serveRepo({ locks: new Map(), repo: repo.cwd })

  expect(served).toBeInstanceOf(Error)
  expect(String(served)).toContain("ほかでマージ中なので今回は見回らない")

  await rm(path)

  expect(await serveRepo({ locks: new Map(), repo: repo.cwd })).toMatchObject({ prs: [] })
})
