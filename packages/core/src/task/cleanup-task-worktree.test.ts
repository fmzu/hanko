import { expect, test } from "bun:test"
import { access, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { getCommit } from "#/git/get-commit"
import { cleanupTaskWorktree } from "#/task/cleanup-task-worktree"
import { makeTaskRepo } from "#/test/make-task-repo"
import { openTaskPr } from "#/test/open-task-pr"

test("worktree とブランチを消す。置き場のブランチは消さない", async () => {
  const repo = await makeTaskRepo()

  await openTaskPr(repo)

  expect(
    await cleanupTaskWorktree({ cwd: repo.cwd, remote: "origin", worktree: repo.task }),
  ).toBeNull()
  expect(access(repo.task.directory)).rejects.toThrow()
  expect(
    await getCommit({ cwd: repo.cwd, revision: `refs/heads/${repo.task.branch}` }),
  ).toBeInstanceOf(Error)
  expect(
    await getCommit({ cwd: repo.remotePath, revision: `refs/heads/${repo.task.branch}` }),
  ).not.toBeInstanceOf(Error)
})

test("書きかけがあれば消さずに、理由を返す", async () => {
  const repo = await makeTaskRepo()

  await openTaskPr(repo)
  await writeFile(join(repo.task.directory, "wip.txt"), "wip")

  const warning = await cleanupTaskWorktree({
    cwd: repo.cwd,
    remote: "origin",
    worktree: repo.task,
  })

  expect(warning).toContain("書きかけがある")
  expect(warning).toContain(repo.task.directory)
  await access(join(repo.task.directory, "wip.txt"))
})
