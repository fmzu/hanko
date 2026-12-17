import { expect, test } from "bun:test"
import { access, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { getCommit } from "#/git/get-commit"
import { getCurrentBranch } from "#/git/get-current-branch"
import { gitText } from "#/git/git-text"
import { readBranchConfig } from "#/git/read-branch-config"
import { createTaskWorktree } from "#/task/create-task-worktree"
import { makeTaskRepo } from "#/test/make-task-repo"

test("入れ先から分けたブランチを worktree に出し、Issue と入れ先を結びつける", async () => {
  const repo = await makeTaskRepo()
  const main = await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null })
  const { branch, directory } = repo.task

  expect(branch).toBe(`task/${repo.issueId.slice(0, 7)}`)
  expect(await getCurrentBranch(directory)).toBe(branch)
  expect(await getCommit({ cwd: repo.cwd, revision: `refs/heads/${branch}` })).toBe(main)
  expect(await readBranchConfig({ cwd: repo.cwd, branch, name: "hankoIssue" })).toBe(repo.issueId)
  expect(await readBranchConfig({ cwd: repo.cwd, branch, name: "hankoTarget" })).toBe("main")
})

test("同じブランチがもうあれば Error。もとのブランチは消さない", async () => {
  const repo = await makeTaskRepo()
  const again = await createTaskWorktree({
    cwd: repo.cwd,
    shortId: repo.issueId.slice(0, 7),
    issueId: repo.issueId,
    target: "main",
    base: String(await getCommit({ cwd: repo.cwd, revision: "refs/heads/main" })),
  })

  expect(again).toBeInstanceOf(Error)
  expect(
    await getCommit({ cwd: repo.cwd, revision: `refs/heads/${repo.task.branch}` }),
  ).not.toBeInstanceOf(Error)
  await access(repo.task.directory)
})

test("設定を書けなければ、作ったブランチと worktree を消して Error", async () => {
  const repo = await makeTaskRepo()
  const base = String(await getCommit({ cwd: repo.cwd, revision: "refs/heads/main" }))

  await writeFile(join(repo.cwd, ".git", "config.lock"), "")

  const created = await createTaskWorktree({
    cwd: repo.cwd,
    shortId: "ffff000",
    issueId: repo.issueId,
    target: "main",
    base,
  })

  expect(created).toBeInstanceOf(Error)
  expect(await getCommit({ cwd: repo.cwd, revision: "refs/heads/task/ffff000" })).toBeInstanceOf(
    Error,
  )
  expect(access(join(repo.task.directory, "..", "ffff000"))).rejects.toThrow()
})
