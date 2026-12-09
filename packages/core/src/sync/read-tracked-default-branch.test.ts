import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { readTrackedDefaultBranch } from "#/sync/read-tracked-default-branch"
import { makeBranchRepo } from "#/test/make-branch-repo"
import { makeTempRepo } from "#/test/make-temp-repo"

test("手元が覚えている置き場の既定のブランチを返す", async () => {
  const repo = await makeBranchRepo()

  expect(await readTrackedDefaultBranch({ cwd: repo.cwd, remote: "origin" })).toBe("main")
})

test("覚えていなければ null", async () => {
  expect(await readTrackedDefaultBranch({ cwd: await makeTempRepo(), remote: "origin" })).toBeNull()
})

test("同じ名前の手元のブランチがあっても読みかえない", async () => {
  const repo = await makeBranchRepo()

  await gitText({ cwd: repo.cwd, args: ["branch", "origin/main"], input: null })

  expect(await readTrackedDefaultBranch({ cwd: repo.cwd, remote: "origin" })).toBe("main")
})
