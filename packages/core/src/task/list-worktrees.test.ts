import { expect, test } from "bun:test"
import { realpath } from "node:fs/promises"
import { listWorktrees } from "#/task/list-worktrees"
import { makeTaskRepo } from "#/test/make-task-repo"
import { makeTempRepo } from "#/test/make-temp-repo"

test("元のリポジトリを先頭に、worktree を並べる", async () => {
  const repo = await makeTaskRepo()
  const worktrees = await listWorktrees(repo.cwd)

  expect(worktrees instanceof Error ? null : worktrees.map((worktree) => worktree.branch)).toEqual([
    "main",
    repo.task.branch,
  ])
  expect(worktrees instanceof Error ? null : worktrees[0]?.directory).toBe(await realpath(repo.cwd))
})

test("git のリポジトリでなければ Error", async () => {
  await makeTempRepo()

  expect(await listWorktrees("/")).toBeInstanceOf(Error)
})
