import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { fetchBranches } from "#/sync/fetch-branches"
import { prepareTaskBase } from "#/task/prepare-task-base"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("入れ先の、置き場の今の先頭のコミットを返す", async () => {
  const repo = await makeBranchRepo()

  await fetchBranches({ cwd: repo.cwd, remote: "origin" })

  const main = await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null })

  expect(await prepareTaskBase({ cwd: repo.cwd, remote: "origin", target: "main" })).toBe(main)
})

test("置き場に無い入れ先は Error", async () => {
  const repo = await makeBranchRepo()

  await fetchBranches({ cwd: repo.cwd, remote: "origin" })

  const base = await prepareTaskBase({ cwd: repo.cwd, remote: "origin", target: "develop" })

  expect(base instanceof Error ? base.message : null).toContain("置き場に無い: develop")
})

test("正しくないブランチの名前は Error", async () => {
  const repo = await makeBranchRepo()

  expect(
    await prepareTaskBase({ cwd: repo.cwd, remote: "origin", target: "--all" }),
  ).toBeInstanceOf(Error)
})
