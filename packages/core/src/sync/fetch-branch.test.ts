import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { fetchBranch } from "#/sync/fetch-branch"
import { cloneTemp } from "#/test/clone-temp"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("別の clone が進めた置き場のブランチを受け取る。無いブランチは Error", async () => {
  const repo = await makeBranchRepo()
  const other = await cloneTemp(repo.remotePath, "b@example.com")

  await gitText({ cwd: other, args: ["switch", "--quiet", "main"], input: null })
  await gitText({
    cwd: other,
    args: ["commit", "--quiet", "--allow-empty", "-m", "進める"],
    input: null,
  })
  await gitText({ cwd: other, args: ["push", "--quiet", "origin", "HEAD:main"], input: null })

  const pushed = String(await gitText({ cwd: other, args: ["rev-parse", "HEAD"], input: null }))

  expect(await fetchBranch({ cwd: repo.cwd, remote: "origin", branch: "main" })).toBe(true)
  expect(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "refs/remotes/origin/main"], input: null }),
  ).toBe(pushed)
  expect(await fetchBranch({ cwd: repo.cwd, remote: "origin", branch: "gone" })).toBeInstanceOf(
    Error,
  )
})
