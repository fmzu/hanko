import { expect, test } from "bun:test"
import type { RepoLocks } from "#/lock/types"
import { withRepoLock } from "#/lock/with-repo-lock"
import { serveRepo } from "#/serve/serve-repo"
import { makeMergeRepo } from "#/test/make-merge-repo"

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
