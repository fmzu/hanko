import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { getRemoteDefaultBranch } from "#/sync/get-remote-default-branch"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("手元が覚えていれば、それを返す", async () => {
  const repo = await makeBranchRepo()

  expect(await getRemoteDefaultBranch({ cwd: repo.cwd, remote: "origin" })).toBe("main")
})

test("手元が覚えていなければ、置き場に聞く", async () => {
  const repo = await makeBranchRepo()

  await gitText({ cwd: repo.cwd, args: ["remote", "set-head", "origin", "--delete"], input: null })
  await gitText({
    cwd: repo.remotePath,
    args: ["symbolic-ref", "HEAD", "refs/heads/main"],
    input: null,
  })

  expect(await getRemoteDefaultBranch({ cwd: repo.cwd, remote: "origin" })).toBe("main")
})
