import { expect, test } from "bun:test"
import { pullForMerge } from "#/merge/pull-for-merge"
import { closePr } from "#/pr/close-pr"
import { getPr } from "#/pr/get-pr"
import { pullHanko } from "#/sync/pull-hanko"
import { pushHanko } from "#/sync/push-hanko"
import { cloneTemp } from "#/test/clone-temp"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("別の PC で閉じた記録も受け取ってから判定する。置き場に届かなければ Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const prId = pickPr(repo.prs, "a").id
  const other = await cloneTemp(repo.remotePath, "b@example.com")

  await pullHanko({ cwd: other, remote: "origin" })
  await closePr({ cwd: other, prId, author: { name: "B", email: "b@example.com" } })
  await pushHanko({ cwd: other, remote: "origin" })

  expect(await pullForMerge({ cwd: repo.cwd, remote: "origin" })).toBeNull()
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "closed" })
  expect(await pullForMerge({ cwd: repo.cwd, remote: "nothing" })).toBeInstanceOf(Error)
})
