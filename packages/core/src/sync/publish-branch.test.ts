import { expect, test } from "bun:test"
import { publishBranch } from "#/sync/publish-branch"
import { gitText } from "#/git/git-text"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("ブランチを置き場へ送り、送った先頭を返す", async () => {
  const repo = await makeBranchRepo()
  const head = await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null })

  expect(await publishBranch({ cwd: repo.cwd, remote: "origin", branch: "feature" })).toBe(
    String(head),
  )
  expect(await gitText({ cwd: repo.remotePath, args: ["rev-parse", "feature"], input: null })).toBe(
    head,
  )
})

test("手元に無いブランチ・置き場の方が進んでいるブランチは Error", async () => {
  const repo = await makeBranchRepo()

  await publishBranch({ cwd: repo.cwd, remote: "origin", branch: "feature" })
  await gitText({
    cwd: repo.cwd,
    args: ["commit", "--quiet", "--amend", "--allow-empty", "-m", "書きかえ"],
    input: null,
  })

  expect(
    await publishBranch({ cwd: repo.cwd, remote: "origin", branch: "nothing" }),
  ).toBeInstanceOf(Error)
  expect(
    await publishBranch({ cwd: repo.cwd, remote: "origin", branch: "feature" }),
  ).toBeInstanceOf(Error)
})
