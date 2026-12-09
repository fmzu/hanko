import { expect, test } from "bun:test"
import { join } from "node:path"
import { hasRemoteBranch } from "#/sync/has-remote-branch"
import { gitText } from "#/git/git-text"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("置き場にあるブランチは true、無いブランチは false", async () => {
  const repo = await makeBranchRepo()

  expect(await hasRemoteBranch({ cwd: repo.cwd, remote: "origin", branch: "main" })).toBe(true)
  expect(await hasRemoteBranch({ cwd: repo.cwd, remote: "origin", branch: "feature" })).toBe(false)
})

test("置き場に届かなければ Error", async () => {
  const repo = await makeBranchRepo()

  await gitText({
    cwd: repo.cwd,
    args: ["remote", "set-url", "origin", join(repo.remotePath, "missing")],
    input: null,
  })

  expect(await hasRemoteBranch({ cwd: repo.cwd, remote: "origin", branch: "main" })).toBeInstanceOf(
    Error,
  )
})

test("名前の後ろだけが一致するブランチは、あることにしない", async () => {
  const repo = await makeBranchRepo()

  await gitText({
    cwd: repo.cwd,
    args: ["push", "--quiet", "origin", "feature:refs/heads/x/develop"],
    input: null,
  })

  expect(await hasRemoteBranch({ cwd: repo.cwd, remote: "origin", branch: "develop" })).toBe(false)
  expect(await hasRemoteBranch({ cwd: repo.cwd, remote: "origin", branch: "x/develop" })).toBe(true)
})
