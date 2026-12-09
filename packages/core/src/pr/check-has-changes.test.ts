import { expect, test } from "bun:test"
import { checkHasChanges } from "#/pr/check-has-changes"
import { gitText } from "#/git/git-text"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("入れ先に無い変更があれば通し、入っていれば Error", async () => {
  const cwd = (await makeBranchRepo()).cwd
  const props = { cwd, remote: "origin", sourceBranch: "feature", targetBranch: "main" }

  expect(await checkHasChanges(props)).toBe(true)

  await gitText({ cwd, args: ["push", "--quiet", "origin", "feature:main"], input: null })

  expect(await checkHasChanges(props)).toBeInstanceOf(Error)
})

test("どちらかのブランチが手元に無ければ、確かめずに通す", async () => {
  const cwd = (await makeBranchRepo()).cwd

  expect(
    await checkHasChanges({ cwd, remote: "origin", sourceBranch: "nothing", targetBranch: "main" }),
  ).toBe(true)
})
