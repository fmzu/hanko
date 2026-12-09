import { expect, test } from "bun:test"
import { fetchBranches } from "#/sync/fetch-branches"
import { gitText } from "#/git/git-text"
import { cloneTemp } from "#/test/clone-temp"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("別の clone が送ったブランチを受け取る", async () => {
  const repo = await makeBranchRepo()
  const other = await cloneTemp(repo.remotePath, "b@example.com")

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature"], input: null })

  expect(await fetchBranches({ cwd: other, remote: "origin" })).toBe(true)
  expect(
    await gitText({ cwd: other, args: ["rev-parse", "refs/remotes/origin/feature"], input: null }),
  ).toBe(await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null }))
})

test("登録されていない remote は Error", async () => {
  const repo = await makeBranchRepo()

  expect(await fetchBranches({ cwd: repo.cwd, remote: "--upload-pack=x" })).toBeInstanceOf(Error)
})
